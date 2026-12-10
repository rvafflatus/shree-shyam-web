-- Public, isolated demo workspace for the /hotel-demo presentation route.
-- Do not use this sample property for real guest identity or payment data.

create table if not exists public.hotel_properties (
  id uuid primary key,
  name text not null,
  city text not null,
  gstin text not null,
  currency text not null default 'INR',
  default_language text not null default 'hi'
);

create table if not exists public.hotel_rooms (
  id uuid primary key,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  room_number integer not null,
  floor integer not null,
  category text not null check (category in ('Standard', 'Deluxe', 'Luxury Suite')),
  base_rate numeric(12, 2) not null check (base_rate >= 0),
  status text not null check (status in ('vacant', 'occupied', 'reserved', 'dirty', 'payment_pending')),
  housekeeping_status text not null check (housekeeping_status in ('clean', 'dirty')),
  current_guest_name text,
  current_guest_phone text,
  check_in_date date,
  check_out_date date,
  pending_amount numeric(12, 2) not null default 0 check (pending_amount >= 0),
  unique (property_id, room_number)
);

create table if not exists public.hotel_reservations (
  id uuid primary key,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  room_id uuid not null references public.hotel_rooms(id) on delete cascade,
  booking_code text not null unique,
  source text not null,
  guest_name text not null,
  guest_phone text not null,
  id_type text,
  id_number text,
  adult_count integer not null default 1 check (adult_count > 0),
  child_count integer not null default 0 check (child_count >= 0),
  arrival_time time,
  check_in date not null,
  check_out date not null,
  total_amount numeric(12, 2) not null default 0 check (total_amount >= 0),
  paid_amount numeric(12, 2) not null default 0 check (paid_amount >= 0),
  status text not null check (status in ('confirmed', 'checked_in', 'checked_out', 'cancelled')),
  created_at timestamptz not null default now(),
  check (check_out > check_in)
);

create table if not exists public.hotel_menu_items (
  id uuid primary key,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  name_en text not null,
  name_hi text not null,
  category text not null,
  price numeric(12, 2) not null check (price >= 0),
  is_veg boolean not null default true,
  is_available boolean not null default true,
  icon text not null default '🍽️',
  unique (property_id, name_en)
);

create table if not exists public.hotel_food_orders (
  id uuid primary key,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  room_id uuid not null references public.hotel_rooms(id) on delete cascade,
  reservation_id uuid references public.hotel_reservations(id) on delete set null,
  room_number integer not null,
  items_json jsonb not null default '[]'::jsonb,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  gst_amount numeric(12, 2) not null default 0 check (gst_amount >= 0),
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  status text not null check (status in ('New', 'Preparing', 'Delivered', 'Service')),
  created_at timestamptz not null default now()
);

create table if not exists public.hotel_payments (
  id uuid primary key,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  room_id uuid not null references public.hotel_rooms(id) on delete cascade,
  reservation_id uuid references public.hotel_reservations(id) on delete set null,
  amount numeric(12, 2) not null check (amount > 0),
  payment_mode text not null check (payment_mode in ('Cash', 'UPI', 'Card')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.hotel_whatsapp_logs (
  id uuid primary key,
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  room_id uuid not null references public.hotel_rooms(id) on delete cascade,
  room_number integer not null,
  guest_name text not null,
  guest_phone text not null,
  message text not null,
  created_at timestamptz not null default now()
);

create index if not exists hotel_rooms_property_status_idx
  on public.hotel_rooms (property_id, status, room_number);
create index if not exists hotel_reservations_property_dates_idx
  on public.hotel_reservations (property_id, check_in, check_out);
create index if not exists hotel_reservations_room_status_idx
  on public.hotel_reservations (room_id, status);
create index if not exists hotel_food_orders_property_created_idx
  on public.hotel_food_orders (property_id, created_at desc);
create index if not exists hotel_food_orders_room_idx
  on public.hotel_food_orders (room_id, created_at desc);
create index if not exists hotel_payments_property_created_idx
  on public.hotel_payments (property_id, created_at desc);
create index if not exists hotel_whatsapp_logs_property_created_idx
  on public.hotel_whatsapp_logs (property_id, created_at desc);

alter table public.hotel_properties enable row level security;
alter table public.hotel_rooms enable row level security;
alter table public.hotel_reservations enable row level security;
alter table public.hotel_menu_items enable row level security;
alter table public.hotel_food_orders enable row level security;
alter table public.hotel_payments enable row level security;
alter table public.hotel_whatsapp_logs enable row level security;

drop policy if exists hotel_demo_property_access on public.hotel_properties;
create policy hotel_demo_property_access on public.hotel_properties
  for all to anon, authenticated
  using (id = '11111111-1111-4111-8111-111111111111'::uuid)
  with check (id = '11111111-1111-4111-8111-111111111111'::uuid);

drop policy if exists hotel_demo_rooms_access on public.hotel_rooms;
create policy hotel_demo_rooms_access on public.hotel_rooms
  for all to anon, authenticated
  using (property_id = '11111111-1111-4111-8111-111111111111'::uuid)
  with check (property_id = '11111111-1111-4111-8111-111111111111'::uuid);

drop policy if exists hotel_demo_reservations_access on public.hotel_reservations;
create policy hotel_demo_reservations_access on public.hotel_reservations
  for all to anon, authenticated
  using (property_id = '11111111-1111-4111-8111-111111111111'::uuid)
  with check (property_id = '11111111-1111-4111-8111-111111111111'::uuid);

drop policy if exists hotel_demo_menu_access on public.hotel_menu_items;
create policy hotel_demo_menu_access on public.hotel_menu_items
  for all to anon, authenticated
  using (property_id = '11111111-1111-4111-8111-111111111111'::uuid)
  with check (property_id = '11111111-1111-4111-8111-111111111111'::uuid);

drop policy if exists hotel_demo_orders_access on public.hotel_food_orders;
create policy hotel_demo_orders_access on public.hotel_food_orders
  for all to anon, authenticated
  using (property_id = '11111111-1111-4111-8111-111111111111'::uuid)
  with check (property_id = '11111111-1111-4111-8111-111111111111'::uuid);

drop policy if exists hotel_demo_payments_access on public.hotel_payments;
create policy hotel_demo_payments_access on public.hotel_payments
  for all to anon, authenticated
  using (property_id = '11111111-1111-4111-8111-111111111111'::uuid)
  with check (property_id = '11111111-1111-4111-8111-111111111111'::uuid);

drop policy if exists hotel_demo_reminders_access on public.hotel_whatsapp_logs;
create policy hotel_demo_reminders_access on public.hotel_whatsapp_logs
  for all to anon, authenticated
  using (property_id = '11111111-1111-4111-8111-111111111111'::uuid)
  with check (property_id = '11111111-1111-4111-8111-111111111111'::uuid);

grant select, insert, update, delete on public.hotel_properties to anon, authenticated;
grant select, insert, update, delete on public.hotel_rooms to anon, authenticated;
grant select, insert, update, delete on public.hotel_reservations to anon, authenticated;
grant select, insert, update, delete on public.hotel_menu_items to anon, authenticated;
grant select, insert, update, delete on public.hotel_food_orders to anon, authenticated;
grant select, insert, update, delete on public.hotel_payments to anon, authenticated;
grant select, insert, update, delete on public.hotel_whatsapp_logs to anon, authenticated;

insert into public.hotel_properties (id, name, city, gstin, currency, default_language)
values (
  '11111111-1111-4111-8111-111111111111',
  'Shree Shyam Heritage & Suites',
  'Jaipur, Rajasthan',
  '08AABCS1234K1Z2',
  'INR',
  'hi'
)
on conflict (id) do nothing;

insert into public.hotel_rooms (
  id, property_id, room_number, floor, category, base_rate, status,
  housekeeping_status, current_guest_name, current_guest_phone,
  check_in_date, check_out_date, pending_amount
)
values
  ('10000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 101, 1, 'Standard', 3200, 'occupied', 'clean', 'Aarav Sharma', '+91 98XXX 10XX1', current_date, current_date + 2, 0),
  ('10000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 102, 1, 'Standard', 3200, 'payment_pending', 'clean', 'Meera Patel', '+91 98XXX 10XX2', current_date - 1, current_date + 1, 1180),
  ('10000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 103, 1, 'Standard', 3200, 'reserved', 'clean', 'Rohan Gupta', '+91 98XXX 10XX3', current_date + 1, current_date + 3, 0),
  ('10000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', 104, 1, 'Deluxe', 4800, 'payment_pending', 'clean', 'Pooja Verma', '+91 98XXX 10XX4', current_date, current_date + 2, 2872.50),
  ('10000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', 105, 2, 'Deluxe', 4800, 'dirty', 'dirty', null, null, null, null, 0),
  ('10000000-0000-4000-8000-000000000006', '11111111-1111-4111-8111-111111111111', 106, 2, 'Deluxe', 4800, 'vacant', 'clean', null, null, null, null, 0),
  ('10000000-0000-4000-8000-000000000007', '11111111-1111-4111-8111-111111111111', 107, 2, 'Deluxe', 4800, 'occupied', 'clean', 'Kabir Singh', '+91 98XXX 10XX7', current_date - 1, current_date + 1, 0),
  ('10000000-0000-4000-8000-000000000008', '11111111-1111-4111-8111-111111111111', 108, 2, 'Deluxe', 4800, 'vacant', 'clean', null, null, null, null, 0),
  ('10000000-0000-4000-8000-000000000009', '11111111-1111-4111-8111-111111111111', 109, 3, 'Luxury Suite', 7800, 'dirty', 'dirty', null, null, null, null, 0),
  ('10000000-0000-4000-8000-000000000010', '11111111-1111-4111-8111-111111111111', 110, 3, 'Luxury Suite', 7800, 'vacant', 'clean', null, null, null, null, 0),
  ('10000000-0000-4000-8000-000000000011', '11111111-1111-4111-8111-111111111111', 111, 3, 'Luxury Suite', 7800, 'vacant', 'clean', null, null, null, null, 0),
  ('10000000-0000-4000-8000-000000000012', '11111111-1111-4111-8111-111111111111', 112, 3, 'Luxury Suite', 7800, 'vacant', 'clean', null, null, null, null, 0)
on conflict (id) do nothing;

insert into public.hotel_reservations (
  id, property_id, room_id, booking_code, source, guest_name, guest_phone,
  id_type, id_number, adult_count, child_count, arrival_time, check_in, check_out,
  total_amount, paid_amount, status, created_at
)
values
  ('20000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000001', 'SS-2401', 'Direct', 'Aarav Sharma', '+91 98XXX 10XX1', null, null, 2, 0, '14:00', current_date, current_date + 2, 7168, 7168, 'checked_in', now()),
  ('20000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000002', 'SS-2402', 'MakeMyTrip', 'Meera Patel', '+91 98XXX 10XX2', null, null, 2, 0, '14:00', current_date - 1, current_date + 1, 7168, 6219, 'checked_in', now()),
  ('20000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000003', 'SS-2403', 'Booking.com', 'Rohan Gupta', '+91 98XXX 10XX3', null, null, 2, 0, '14:00', current_date + 1, current_date + 3, 7168, 0, 'confirmed', now()),
  ('20000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000004', 'SS-2404', 'Direct', 'Pooja Verma', '+91 98XXX 10XX4', null, null, 2, 0, '14:00', current_date, current_date + 2, 10752, 8352, 'checked_in', now()),
  ('20000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000007', 'SS-2405', 'Goibibo', 'Kabir Singh', '+91 98XXX 10XX7', null, null, 2, 0, '14:00', current_date - 1, current_date + 1, 10752, 10752, 'checked_in', now())
on conflict (id) do nothing;

insert into public.hotel_menu_items (id, property_id, name_en, name_hi, category, price, is_veg, is_available, icon)
values
  ('30000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'Aloo Paratha', 'आलू पराठा', 'Breakfast', 120, true, true, '🫓'),
  ('30000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', 'Poha', 'पोहा', 'Breakfast', 90, true, true, '🍲'),
  ('30000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', 'Masala Chai', 'मसाला चाय', 'Beverages', 50, true, true, '☕'),
  ('30000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', 'Paneer Butter Masala', 'पनीर बटर मसाला', 'Main course', 260, true, true, '🍛'),
  ('30000000-0000-4000-8000-000000000005', '11111111-1111-4111-8111-111111111111', 'Dal Tadka', 'दाल तड़का', 'Main course', 190, true, true, '🥘'),
  ('30000000-0000-4000-8000-000000000006', '11111111-1111-4111-8111-111111111111', 'Veg Biryani', 'वेज बिरयानी', 'Main course', 220, true, true, '🍚'),
  ('30000000-0000-4000-8000-000000000007', '11111111-1111-4111-8111-111111111111', 'Cold Coffee', 'कोल्ड कॉफी', 'Beverages', 110, true, true, '🥤'),
  ('30000000-0000-4000-8000-000000000008', '11111111-1111-4111-8111-111111111111', 'Chicken Curry', 'चिकन करी', 'Main course', 320, false, true, '🍗')
on conflict (id) do nothing;

insert into public.hotel_food_orders (
  id, property_id, room_id, reservation_id, room_number, items_json, subtotal, gst_amount, total_amount, status, created_at
)
values
  ('40000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 102, '[{"name":"Masala Chai","quantity":2,"price":50},{"name":"Aloo Paratha","quantity":1,"price":120}]'::jsonb, 220, 11, 231, 'Delivered', now()),
  ('40000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000004', 104, '[{"name":"Paneer Butter Masala","quantity":1,"price":260},{"name":"Dal Tadka","quantity":1,"price":190}]'::jsonb, 450, 22.50, 472.50, 'Preparing', now())
on conflict (id) do nothing;

insert into public.hotel_payments (id, property_id, room_id, reservation_id, amount, payment_mode, notes, created_at)
values
  ('50000000-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 7168, 'UPI', 'Advance + room tariff', now()),
  ('50000000-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002', 6219, 'Cash', 'Check-in payment', now()),
  ('50000000-0000-4000-8000-000000000003', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000004', '20000000-0000-4000-8000-000000000004', 8352, 'Card', 'Advance payment', now()),
  ('50000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-111111111111', '10000000-0000-4000-8000-000000000007', '20000000-0000-4000-8000-000000000005', 10752, 'UPI', 'Room tariff', now())
on conflict (id) do nothing;
