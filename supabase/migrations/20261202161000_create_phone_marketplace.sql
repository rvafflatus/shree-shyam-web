create table if not exists public.phone_inventory (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  storage_capacity text,
  condition text,
  price numeric(12, 2) not null check (price > 0),
  image_url text,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz not null default now()
);

alter table public.phone_inventory enable row level security;
revoke all on table public.phone_inventory from public, anon, authenticated;
grant select on table public.phone_inventory to anon, authenticated;

drop policy if exists public_read_approved_phones on public.phone_inventory;
create policy public_read_approved_phones
  on public.phone_inventory
  for select
  to anon, authenticated
  using (status = 'Approved');

create or replace view public.public_approved_phones
with (security_invoker = true)
as
select
  id,
  brand,
  model,
  storage_capacity,
  condition,
  price,
  image_url,
  created_at
from public.phone_inventory
where status = 'Approved';

revoke all on table public.public_approved_phones from public;
grant select on table public.public_approved_phones to anon, authenticated;

create table if not exists public.old_phones (
  id uuid primary key default gen_random_uuid(),
  seller_name text not null,
  seller_phone text not null,
  seller_city text,
  brand text not null,
  model text not null,
  storage_capacity text,
  condition text not null,
  expected_price numeric(12, 2) not null check (expected_price > 0),
  photo_path text,
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz not null default now()
);

alter table public.old_phones enable row level security;
revoke all on table public.old_phones from public, anon, authenticated;
grant insert on table public.old_phones to anon, authenticated;

drop policy if exists public_submit_pending_old_phones on public.old_phones;
create policy public_submit_pending_old_phones
  on public.old_phones
  for insert
  to anon, authenticated
  with check (
    status = 'Pending'
    and length(trim(seller_name)) between 1 and 120
    and length(trim(seller_phone)) between 1 and 20
    and length(trim(brand)) between 1 and 80
    and length(trim(model)) between 1 and 120
    and expected_price > 0
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'old-phone-photos',
  'old-phone-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists public_upload_old_phone_photos on storage.objects;
create policy public_upload_old_phone_photos
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'old-phone-photos');
