-- Room-service ordering by QR code. Guests never touch hotel tables directly:
-- they can only call the two functions below with a room's secret token.

create table if not exists public.hotel_room_qr_codes (
  room_id uuid primary key references public.hotel_rooms(id) on delete cascade,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  token text not null unique default replace(gen_random_uuid()::text, '-', '') check (length(token) >= 32),
  created_at timestamptz not null default now()
);

create index if not exists hotel_room_qr_codes_property_idx
  on public.hotel_room_qr_codes (property_id);

alter table public.hotel_room_qr_codes enable row level security;

revoke all on public.hotel_room_qr_codes from public, anon, authenticated;
grant select, insert, update on public.hotel_room_qr_codes to anon, authenticated;

drop policy if exists hotel_room_qr_codes_access on public.hotel_room_qr_codes;
create policy hotel_room_qr_codes_access on public.hotel_room_qr_codes
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_room_qr_codes.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    (
      property_id = '11111111-1111-4111-8111-111111111111'::uuid
      or exists (
        select 1
        from public.hotel_property_members as membership
        where membership.property_id = hotel_room_qr_codes.property_id
          and membership.user_id = auth.uid()
      )
    )
    and exists (
      select 1
      from public.hotel_rooms as room
      where room.id = hotel_room_qr_codes.room_id
        and room.property_id = hotel_room_qr_codes.property_id
    )
  );

alter table public.hotel_food_orders add column if not exists note text;

create or replace function public.get_room_ordering(p_token text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  target_room public.hotel_rooms%rowtype;
  stay_id uuid;
begin
  select room.* into target_room
  from public.hotel_room_qr_codes as code
  join public.hotel_rooms as room
    on room.id = code.room_id and room.property_id = code.property_id
  where code.token = p_token;

  if not found then
    return null;
  end if;

  if target_room.status in ('occupied', 'payment_pending') and target_room.current_guest_name is not null then
    select reservation.id into stay_id
    from public.hotel_reservations as reservation
    where reservation.room_id = target_room.id
      and reservation.property_id = target_room.property_id
      and reservation.status = 'checked_in'
    order by reservation.created_at desc
    limit 1;
  end if;

  return jsonb_build_object(
    'hotel_name', (select property.name from public.hotel_properties as property where property.id = target_room.property_id),
    'room_number', target_room.room_number,
    'can_order', stay_id is not null,
    'menu', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', item.id, 'name_en', item.name_en, 'name_hi', item.name_hi, 'category', item.category,
        'price', item.price, 'is_veg', item.is_veg, 'icon', item.icon
      ) order by item.category, item.name_en)
      from public.hotel_menu_items as item
      where item.property_id = target_room.property_id and item.is_available
    ), '[]'::jsonb),
    -- Limited to the current stay so a new guest never sees the previous guest's orders.
    'orders', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', food.id, 'items', food.items_json, 'total_amount', food.total_amount,
        'status', food.status, 'created_at', food.created_at
      ) order by food.created_at desc)
      from public.hotel_food_orders as food
      where food.reservation_id = stay_id and food.room_id = target_room.id and food.status <> 'Service'
    ), '[]'::jsonb)
  );
end;
$function$;

create or replace function public.place_room_order(p_token text, p_order_id uuid, p_items jsonb, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  target_room public.hotel_rooms%rowtype;
  stay_id uuid;
  clean_note text := nullif(btrim(coalesce(p_note, '')), '');
  line_count integer;
  priced_count integer;
  order_items jsonb;
  order_subtotal numeric(12, 2);
  order_tax numeric(12, 2);
begin
  -- The row lock serialises orders for a room, keeping the balance and order limit correct.
  select room.* into target_room
  from public.hotel_room_qr_codes as code
  join public.hotel_rooms as room
    on room.id = code.room_id and room.property_id = code.property_id
  where code.token = p_token
  for update of room;

  if not found then
    raise exception 'This QR code is no longer valid. Please contact the front desk.';
  end if;

  -- A retry after a lost response must not create or charge a second order.
  if exists (select 1 from public.hotel_food_orders as food where food.id = p_order_id and food.room_id = target_room.id) then
    return p_order_id;
  end if;

  if target_room.status in ('occupied', 'payment_pending') and target_room.current_guest_name is not null then
    select reservation.id into stay_id
    from public.hotel_reservations as reservation
    where reservation.room_id = target_room.id
      and reservation.property_id = target_room.property_id
      and reservation.status = 'checked_in'
    order by reservation.created_at desc
    limit 1;
  end if;
  if stay_id is null then
    raise exception 'Ordering is available only after check-in. Please contact the front desk.';
  end if;

  if (select count(*) from public.hotel_food_orders as food where food.reservation_id = stay_id and food.status = 'New') >= 5 then
    raise exception 'You already have several orders waiting. Please call the front desk.';
  end if;

  if length(clean_note) > 200 then
    raise exception 'Keep instructions under 200 characters.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Choose at least one dish.';
  end if;
  line_count := jsonb_array_length(p_items);
  if line_count < 1 or line_count > 50 then
    raise exception 'Choose between 1 and 50 dishes.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) as line
    where coalesce(line ->> 'quantity', '') !~ '^([1-9]|1[0-9]|20)$'
  ) then
    raise exception 'Each quantity must be between 1 and 20.';
  end if;
  if (select count(distinct line ->> 'id') from jsonb_array_elements(p_items) as line) <> line_count then
    raise exception 'Each dish can be listed only once.';
  end if;

  -- Names and prices always come from the menu, never from the guest's phone.
  select
    count(*),
    jsonb_agg(jsonb_build_object('name', item.name_en, 'quantity', (line ->> 'quantity')::integer, 'price', item.price)),
    sum(item.price * (line ->> 'quantity')::integer)
  into priced_count, order_items, order_subtotal
  from jsonb_array_elements(p_items) as line
  join public.hotel_menu_items as item
    on item.id::text = line ->> 'id'
    and item.property_id = target_room.property_id
    and item.is_available;

  if priced_count <> line_count then
    raise exception 'A dish in your cart is no longer available. Please review your order.';
  end if;

  order_tax := round(order_subtotal * 0.05, 2);

  insert into public.hotel_food_orders (
    id, property_id, room_id, reservation_id, room_number, items_json, subtotal, gst_amount, total_amount, status, note
  )
  values (
    p_order_id, target_room.property_id, target_room.id, stay_id, target_room.room_number,
    order_items, order_subtotal, order_tax, order_subtotal + order_tax, 'New', clean_note
  );

  update public.hotel_rooms
  set pending_amount = pending_amount + order_subtotal + order_tax,
      status = 'payment_pending'
  where id = target_room.id;

  return p_order_id;
end;
$function$;

revoke all on function public.get_room_ordering(text) from public;
revoke all on function public.place_room_order(text, uuid, jsonb, text) from public;
grant execute on function public.get_room_ordering(text) to anon, authenticated;
grant execute on function public.place_room_order(text, uuid, jsonb, text) to anon, authenticated;
