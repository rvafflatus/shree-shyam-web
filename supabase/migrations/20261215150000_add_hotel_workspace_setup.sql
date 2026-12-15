alter table public.hotel_properties
  add column if not exists address text not null default '',
  add column if not exists contact_phone text not null default '',
  add column if not exists check_in_time time not null default time '14:00',
  add column if not exists check_out_time time not null default time '11:00',
  add column if not exists workspace_setup_complete boolean not null default false;

alter table public.hotel_rooms
  drop constraint if exists hotel_rooms_category_check;

alter table public.hotel_rooms
  add constraint hotel_rooms_category_check
  check (length(btrim(category)) between 1 and 80);

create or replace function public.setup_hotel_workspace(
  p_property_id uuid,
  p_name text,
  p_city text,
  p_address text,
  p_contact_phone text,
  p_gstin text,
  p_check_in_time time,
  p_check_out_time time,
  p_rooms jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_user_id uuid := auth.uid();
  clean_name text := nullif(btrim(coalesce(p_name, '')), '');
  clean_city text := nullif(btrim(coalesce(p_city, '')), '');
  clean_address text := btrim(coalesce(p_address, ''));
  clean_phone text := btrim(coalesce(p_contact_phone, ''));
  clean_gstin text := upper(btrim(coalesce(p_gstin, '')));
  room_count integer;
  distinct_room_count integer;
begin
  if current_user_id is null then
    raise exception 'Sign in is required to configure a hotel workspace.';
  end if;
  if not exists (
    select 1
    from public.hotel_property_members as membership
    where membership.property_id = p_property_id
      and membership.user_id = current_user_id
      and membership.role = 'owner'
  ) then
    raise exception 'Only this hotel workspace owner can complete its setup.';
  end if;
  if clean_name is null or length(clean_name) > 120 then
    raise exception 'Hotel name must be between 1 and 120 characters.';
  end if;
  if clean_city is null or length(clean_city) > 120 then
    raise exception 'City must be between 1 and 120 characters.';
  end if;
  if length(clean_address) > 300 or length(clean_phone) > 30 or length(clean_gstin) > 15 then
    raise exception 'Address, phone, or GSTIN is longer than allowed.';
  end if;
  if p_check_in_time is null or p_check_out_time is null or p_check_in_time = p_check_out_time then
    raise exception 'Choose valid and different check-in and check-out times.';
  end if;
  if p_rooms is null or jsonb_typeof(p_rooms) is distinct from 'array' then
    raise exception 'Room inventory must be a list.';
  end if;
  if jsonb_array_length(p_rooms) < 1 or jsonb_array_length(p_rooms) > 500 then
    raise exception 'Add between 1 and 500 rooms to continue.';
  end if;
  if exists (
    select 1
    from public.hotel_properties as property
    where property.id = p_property_id
      and property.workspace_setup_complete
  ) then
    raise exception 'This hotel workspace has already completed its initial setup.';
  end if;

  select count(*), count(distinct room.room_number)
  into room_count, distinct_room_count
  from jsonb_to_recordset(p_rooms) as room(
    room_number integer,
    floor integer,
    category text,
    base_rate numeric
  );

  if room_count <> jsonb_array_length(p_rooms) or room_count <> distinct_room_count then
    raise exception 'Room numbers must be present and unique.';
  end if;
  if exists (
    select 1
    from jsonb_to_recordset(p_rooms) as room(
      room_number integer,
      floor integer,
      category text,
      base_rate numeric
    )
    where room.room_number is null
      or room.room_number < 1
      or room.floor is null
      or room.floor < 0
      or room.category is null
      or length(btrim(room.category)) not between 1 and 80
      or room.base_rate is null
      or room.base_rate < 0
  ) then
    raise exception 'Check each room number, floor, category, and nightly rate.';
  end if;

  if exists (select 1 from public.hotel_reservations where property_id = p_property_id)
    or exists (select 1 from public.hotel_food_orders where property_id = p_property_id)
    or exists (select 1 from public.hotel_payments where property_id = p_property_id)
    or exists (select 1 from public.hotel_whatsapp_logs where property_id = p_property_id)
    or exists (
      select 1
      from public.hotel_rooms
      where property_id = p_property_id
        and (
          status <> 'vacant'
          or housekeeping_status <> 'clean'
          or current_guest_name is not null
          or current_guest_phone is not null
          or check_in_date is not null
          or check_out_date is not null
          or pending_amount <> 0
        )
    ) then
    raise exception 'This workspace already has hotel records; contact support before changing its initial room setup.';
  end if;

  update public.hotel_properties
  set name = clean_name,
      city = clean_city,
      address = clean_address,
      contact_phone = clean_phone,
      gstin = clean_gstin,
      check_in_time = p_check_in_time,
      check_out_time = p_check_out_time,
      workspace_setup_complete = true
  where id = p_property_id;

  delete from public.hotel_rooms
  where property_id = p_property_id;

  insert into public.hotel_rooms (
    id,
    property_id,
    room_number,
    floor,
    category,
    base_rate,
    status,
    housekeeping_status,
    current_guest_name,
    current_guest_phone,
    check_in_date,
    check_out_date,
    pending_amount
  )
  select
    gen_random_uuid(),
    p_property_id,
    room.room_number,
    room.floor,
    btrim(room.category),
    room.base_rate,
    'vacant',
    'clean',
    null,
    null,
    null,
    null,
    0
  from jsonb_to_recordset(p_rooms) as room(
    room_number integer,
    floor integer,
    category text,
    base_rate numeric
  );

  return p_property_id;
end;
$function$;

revoke all on function public.setup_hotel_workspace(uuid, text, text, text, text, text, time, time, jsonb) from public, anon;
grant execute on function public.setup_hotel_workspace(uuid, text, text, text, text, text, time, time, jsonb) to authenticated;
