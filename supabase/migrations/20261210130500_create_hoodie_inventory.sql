create table if not exists public.hoodie_inventory (
  id uuid primary key default gen_random_uuid(),
  design_number bigint generated always as identity unique,
  name text not null check (length(trim(name)) between 1 and 120),
  design_type text not null check (
    design_type in (
      'Text & Name Print',
      'Photo Print',
      'Couple Design',
      'Graphic Print',
      'Family Text Print',
      'Team & Brand Logo',
      'Other'
    )
  ),
  price numeric(12, 2) not null check (price > 0 and price <= 10000000),
  colors text[] not null default '{}',
  sizes text[] not null default '{}',
  description text check (description is null or length(description) <= 1000),
  image_url text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.hoodie_inventory enable row level security;
revoke all on table public.hoodie_inventory from public, anon, authenticated;
grant select on table public.hoodie_inventory to anon, authenticated;

drop policy if exists public_read_active_hoodies on public.hoodie_inventory;
create policy public_read_active_hoodies
  on public.hoodie_inventory
  for select
  to anon, authenticated
  using (is_active);

drop policy if exists admin_read_hoodie_inventory on public.hoodie_inventory;
create policy admin_read_hoodie_inventory
  on public.hoodie_inventory
  for select
  to authenticated
  using (
    coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
  );

create or replace view public.public_hoodie_listings
with (security_invoker = true)
as
select
  id,
  'HD-' || lpad(design_number::text, 3, '0') as design_number,
  name,
  design_type,
  price,
  colors,
  sizes,
  description,
  image_url,
  created_at
from public.hoodie_inventory
where is_active;

revoke all on table public.public_hoodie_listings from public;
grant select on table public.public_hoodie_listings to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hoodie-product-photos',
  'hoodie-product-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists admin_upload_hoodie_product_photos on storage.objects;
create policy admin_upload_hoodie_product_photos
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'hoodie-product-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

drop policy if exists admin_delete_hoodie_product_photos on storage.objects;
create policy admin_delete_hoodie_product_photos
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'hoodie-product-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

create or replace function public.create_admin_hoodie_listing(
  p_name text,
  p_design_type text,
  p_price numeric,
  p_colors text[],
  p_sizes text[],
  p_description text,
  p_image_url text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing_id uuid;
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only marketplace admins can add hoodie listings';
  end if;

  if p_name is null or length(trim(p_name)) not between 1 and 120 then
    raise exception 'Hoodie name must be between 1 and 120 characters';
  end if;

  if p_design_type is null
    or p_design_type not in (
      'Text & Name Print',
      'Photo Print',
      'Couple Design',
      'Graphic Print',
      'Family Text Print',
      'Team & Brand Logo',
      'Other'
    )
  then
    raise exception 'Choose a valid hoodie design type';
  end if;

  if p_price is null or p_price <= 0 or p_price > 10000000 then
    raise exception 'Price must be greater than zero and no more than 10000000';
  end if;

  if p_colors is null
    or cardinality(p_colors) > 10
    or exists (
      select 1
      from unnest(p_colors) as input_values(color)
      where length(trim(input_values.color)) not between 1 and 40
    )
  then
    raise exception 'Enter up to 10 colors, each between 1 and 40 characters';
  end if;

  if p_sizes is null
    or cardinality(p_sizes) > 10
    or exists (
      select 1
      from unnest(p_sizes) as input_values(size)
      where length(trim(input_values.size)) not between 1 and 40
    )
  then
    raise exception 'Enter up to 10 sizes, each between 1 and 40 characters';
  end if;

  if p_description is not null and length(p_description) > 1000 then
    raise exception 'Description must be 1000 characters or fewer';
  end if;

  if p_image_url is null
    or p_image_url !~ '^https://qnuyqbdiimqczmbelmux\.supabase\.co/storage/v1/object/public/hoodie-product-photos/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
  then
    raise exception 'Upload a JPG, PNG, or WebP photo to the hoodie product photos bucket';
  end if;

  insert into public.hoodie_inventory (
    name,
    design_type,
    price,
    colors,
    sizes,
    description,
    image_url
  )
  values (
    trim(p_name),
    p_design_type,
    p_price,
    array(select trim(input_values.value) from unnest(p_colors) as input_values(value)),
    array(select trim(input_values.value) from unnest(p_sizes) as input_values(value)),
    nullif(trim(p_description), ''),
    p_image_url
  )
  returning id into listing_id;

  return listing_id;
end;
$$;

revoke all on function public.create_admin_hoodie_listing(text, text, numeric, text[], text[], text, text) from public, anon;
grant execute on function public.create_admin_hoodie_listing(text, text, numeric, text[], text[], text, text) to authenticated;

create or replace function public.delete_admin_hoodie_listing(p_listing_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  listing public.hoodie_inventory%rowtype;
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only marketplace admins can delete hoodie listings';
  end if;

  select *
  into listing
  from public.hoodie_inventory
  where id = p_listing_id
  for update;

  if not found then
    raise exception 'Hoodie listing not found';
  end if;

  delete from public.hoodie_inventory
  where id = listing.id;

  return listing.image_url;
end;
$$;

revoke all on function public.delete_admin_hoodie_listing(uuid) from public, anon;
grant execute on function public.delete_admin_hoodie_listing(uuid) to authenticated;
