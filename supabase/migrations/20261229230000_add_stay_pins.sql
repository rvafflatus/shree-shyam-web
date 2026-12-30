-- A 4-digit PIN per stay. A room's QR code alone can no longer place an order.

create table if not exists public.hotel_stay_pins (
  reservation_id uuid primary key references public.hotel_reservations(id) on delete cascade,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  pin text not null default lpad((('x' || left(replace(gen_random_uuid()::text, '-', ''), 8))::bit(32)::bigint % 10000)::text, 4, '0')
    check (pin ~ '^[0-9]{4}$'),
  failed_attempts integer not null default 0
);

alter table public.hotel_stay_pins enable row level security;

revoke all on public.hotel_stay_pins from public, anon, authenticated;
grant select, update on public.hotel_stay_pins to anon, authenticated;

drop policy if exists hotel_stay_pins_access on public.hotel_stay_pins;
create policy hotel_stay_pins_access on public.hotel_stay_pins
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_stay_pins.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_stay_pins.property_id
        and membership.user_id = auth.uid()
    )
  );

create or replace function public.create_stay_pin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  insert into public.hotel_stay_pins (reservation_id, property_id)
  values (new.id, new.property_id)
  on conflict (reservation_id) do nothing;
  return new;
end;
$function$;

revoke all on function public.create_stay_pin() from public, anon, authenticated;

drop trigger if exists hotel_reservations_stay_pin on public.hotel_reservations;
create trigger hotel_reservations_stay_pin
  after insert or update of status on public.hotel_reservations
  for each row when (new.status = 'checked_in')
  execute function public.create_stay_pin();

-- Guests who are already checked in.
insert into public.hotel_stay_pins (reservation_id, property_id)
select id, property_id from public.hotel_reservations where status = 'checked_in'
on conflict (reservation_id) do nothing;

-- The old signature would still accept orders without a PIN.
drop function if exists public.place_room_order(text, uuid, jsonb, text);

-- Returns null for a wrong PIN: raising an error would roll back the failed-attempt count.
create or replace function public.place_room_order(p_token text, p_order_id uuid, p_items jsonb, p_note text default null, p_pin text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  target_room public.hotel_rooms%rowtype;
  stay_pin public.hotel_stay_pins%rowtype;
  stay_id uuid;
  clean_note text := nullif(btrim(coalesce(p_note, '')), '');
  line_count integer;
  priced_count integer;
  order_items jsonb;
  order_subtotal numeric(12, 2);
  order_tax numeric(12, 2);
begin
  -- The row lock serialises orders for a room, keeping the balance, order limit and PIN attempts correct.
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

  if not exists (
    select 1 from public.hotel_properties as property
    where property.id = target_room.property_id and property.qr_ordering_enabled
  ) then
    raise exception 'QR ordering is turned off. Please call the front desk.';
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

  if coalesce(p_pin, '') !~ '^[0-9]{4}$' then
    raise exception 'Enter your 4-digit stay PIN. Ask the front desk if you do not have it.';
  end if;

  select pins.* into stay_pin from public.hotel_stay_pins as pins where pins.reservation_id = stay_id for update;
  if not found then
    raise exception 'Your stay PIN is not ready. Please contact the front desk.';
  end if;
  if stay_pin.failed_attempts >= 5 then
    raise exception 'Too many wrong PIN attempts. Ask the front desk for a new PIN.';
  end if;
  if stay_pin.pin <> p_pin then
    update public.hotel_stay_pins set failed_attempts = failed_attempts + 1 where reservation_id = stay_id;
    return null;
  end if;
  if stay_pin.failed_attempts > 0 then
    update public.hotel_stay_pins set failed_attempts = 0 where reservation_id = stay_id;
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

revoke all on function public.place_room_order(text, uuid, jsonb, text, text) from public;
grant execute on function public.place_room_order(text, uuid, jsonb, text, text) to anon, authenticated;
