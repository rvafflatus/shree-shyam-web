create table if not exists public.artificial_jewellery_inventory (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  jewellery_type text not null check (jewellery_type in ('Necklace', 'Earrings', 'Bangles', 'Ring', 'Bridal Set', 'Anklet', 'Other')),
  material text not null check (material in ('Gold-Plated', 'Oxidized Silver', 'Kundan', 'Pearl', 'American Diamond', 'Other')),
  finish_color text check (finish_color is null or length(finish_color) <= 60),
  occasion text check (occasion is null or length(occasion) <= 80),
  price numeric(12, 2) not null check (price > 0 and price <= 10000000),
  quantity integer not null check (quantity between 1 and 100000),
  listing_type text not null check (listing_type in ('New', 'Wholesale', 'Retail')),
  description text check (description is null or length(description) <= 1000),
  seller_name text not null check (length(trim(seller_name)) between 1 and 120),
  seller_phone text not null check (length(trim(seller_phone)) between 1 and 20),
  whatsapp_number text check (whatsapp_number is null or length(trim(whatsapp_number)) between 1 and 20),
  photo_urls text[] not null check (cardinality(photo_urls) between 1 and 5),
  status text not null default 'Approved' check (status = 'Approved'),
  created_at timestamptz not null default now()
);

alter table public.artificial_jewellery_inventory enable row level security;
revoke all on table public.artificial_jewellery_inventory from public, anon, authenticated;
grant select on table public.artificial_jewellery_inventory to anon, authenticated;

drop policy if exists public_read_approved_artificial_jewellery on public.artificial_jewellery_inventory;
create policy public_read_approved_artificial_jewellery
  on public.artificial_jewellery_inventory
  for select
  to anon, authenticated
  using (status = 'Approved');

create or replace view public.public_approved_artificial_jewellery
with (security_invoker = true)
as
select
  id,
  title,
  jewellery_type,
  material,
  finish_color,
  occasion,
  price,
  quantity,
  listing_type,
  description,
  seller_name,
  seller_phone,
  whatsapp_number,
  photo_urls,
  created_at
from public.artificial_jewellery_inventory
where status = 'Approved';

revoke all on table public.public_approved_artificial_jewellery from public;
grant select on table public.public_approved_artificial_jewellery to anon, authenticated;

create table if not exists public.artificial_jewellery_submissions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  jewellery_type text not null check (jewellery_type in ('Necklace', 'Earrings', 'Bangles', 'Ring', 'Bridal Set', 'Anklet', 'Other')),
  material text not null check (material in ('Gold-Plated', 'Oxidized Silver', 'Kundan', 'Pearl', 'American Diamond', 'Other')),
  finish_color text check (finish_color is null or length(finish_color) <= 60),
  occasion text check (occasion is null or length(occasion) <= 80),
  price numeric(12, 2) not null check (price > 0 and price <= 10000000),
  quantity integer not null check (quantity between 1 and 100000),
  listing_type text not null check (listing_type in ('New', 'Wholesale', 'Retail')),
  description text check (description is null or length(description) <= 1000),
  seller_name text not null check (length(trim(seller_name)) between 1 and 120),
  seller_phone text not null check (length(trim(seller_phone)) between 1 and 20),
  whatsapp_number text check (whatsapp_number is null or length(trim(whatsapp_number)) between 1 and 20),
  photo_paths text[] not null check (cardinality(photo_paths) between 1 and 5),
  status text not null default 'Pending' check (status in ('Pending', 'Approved', 'Rejected')),
  created_at timestamptz not null default now()
);

alter table public.artificial_jewellery_submissions enable row level security;
revoke all on table public.artificial_jewellery_submissions from public, anon, authenticated;
grant insert on table public.artificial_jewellery_submissions to anon, authenticated;
grant select on table public.artificial_jewellery_submissions to authenticated;

drop policy if exists public_submit_pending_artificial_jewellery on public.artificial_jewellery_submissions;
create policy public_submit_pending_artificial_jewellery
  on public.artificial_jewellery_submissions
  for insert
  to anon, authenticated
  with check (
    status = 'Pending'
    and length(trim(title)) between 1 and 120
    and length(trim(seller_name)) between 1 and 120
    and length(trim(seller_phone)) between 1 and 20
    and cardinality(photo_paths) between 1 and 5
  );

drop policy if exists admin_read_artificial_jewellery_submissions on public.artificial_jewellery_submissions;
create policy admin_read_artificial_jewellery_submissions
  on public.artificial_jewellery_submissions
  for select
  to authenticated
  using (
    coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'artificial-jewellery-photos',
  'artificial-jewellery-photos',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists public_upload_artificial_jewellery_photos on storage.objects;
create policy public_upload_artificial_jewellery_photos
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'artificial-jewellery-photos');

drop policy if exists admin_read_artificial_jewellery_photos on storage.objects;
create policy admin_read_artificial_jewellery_photos
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'artificial-jewellery-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

drop policy if exists admin_delete_artificial_jewellery_photos on storage.objects;
create policy admin_delete_artificial_jewellery_photos
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'artificial-jewellery-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'approved-artificial-jewellery-photos',
  'approved-artificial-jewellery-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists admin_upload_approved_artificial_jewellery_photos on storage.objects;
create policy admin_upload_approved_artificial_jewellery_photos
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'approved-artificial-jewellery-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

drop policy if exists admin_delete_approved_artificial_jewellery_photos on storage.objects;
create policy admin_delete_approved_artificial_jewellery_photos
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'approved-artificial-jewellery-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

drop function if exists public.approve_artificial_jewellery_submission(uuid, text[]);
create function public.approve_artificial_jewellery_submission(
  p_submission_id uuid,
  p_public_photo_urls text[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  submission public.artificial_jewellery_submissions%rowtype;
  inventory_id uuid;
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only jewellery marketplace admins can approve submissions';
  end if;

  select *
  into submission
  from public.artificial_jewellery_submissions
  where id = p_submission_id
  for update;

  if not found then
    raise exception 'Jewellery submission not found';
  end if;

  if submission.status <> 'Pending' then
    raise exception 'Only pending jewellery submissions can be approved';
  end if;

  if p_public_photo_urls is null
    or cardinality(p_public_photo_urls) not between 1 and 5
    or cardinality(p_public_photo_urls) <> cardinality(submission.photo_paths)
    or exists (
      select 1
      from unnest(p_public_photo_urls) as urls(photo_url)
      where urls.photo_url !~ '^https://qnuyqbdiimqczmbelmux\.supabase\.co/storage/v1/object/public/approved-artificial-jewellery-photos/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
    )
  then
    raise exception 'Approved jewellery photos must be uploaded to the approved jewellery photos bucket';
  end if;

  insert into public.artificial_jewellery_inventory (
    title,
    jewellery_type,
    material,
    finish_color,
    occasion,
    price,
    quantity,
    listing_type,
    description,
    seller_name,
    seller_phone,
    whatsapp_number,
    photo_urls,
    status
  )
  values (
    submission.title,
    submission.jewellery_type,
    submission.material,
    submission.finish_color,
    submission.occasion,
    submission.price,
    submission.quantity,
    submission.listing_type,
    submission.description,
    submission.seller_name,
    submission.seller_phone,
    submission.whatsapp_number,
    p_public_photo_urls,
    'Approved'
  )
  returning id into inventory_id;

  update public.artificial_jewellery_submissions
  set status = 'Approved'
  where id = submission.id;

  return inventory_id;
end;
$$;

revoke all on function public.approve_artificial_jewellery_submission(uuid, text[]) from public, anon;
grant execute on function public.approve_artificial_jewellery_submission(uuid, text[]) to authenticated;

drop function if exists public.reject_artificial_jewellery_submission(uuid);
create function public.reject_artificial_jewellery_submission(p_submission_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only jewellery marketplace admins can reject submissions';
  end if;

  update public.artificial_jewellery_submissions
  set status = 'Rejected'
  where id = p_submission_id
    and status = 'Pending';

  if not found then
    raise exception 'Only pending jewellery submissions can be rejected';
  end if;
end;
$$;

revoke all on function public.reject_artificial_jewellery_submission(uuid) from public, anon;
grant execute on function public.reject_artificial_jewellery_submission(uuid) to authenticated;
