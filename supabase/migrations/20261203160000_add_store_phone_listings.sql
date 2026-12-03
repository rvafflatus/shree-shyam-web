alter table public.old_phones
  add column if not exists notes text,
  add column if not exists listing_source text not null default 'Seller / Used',
  add column if not exists public_photo_url text;

alter table public.old_phones
  add constraint old_phones_notes_length_check
    check (notes is null or length(notes) <= 1000),
  add constraint old_phones_listing_source_check
    check (listing_source in ('Seller / Used', 'Store / New'));

alter table public.phone_inventory
  add column if not exists notes text,
  add column if not exists listing_source text not null default 'Seller / Used';

alter table public.phone_inventory
  add constraint phone_inventory_notes_length_check
    check (notes is null or length(notes) <= 1000),
  add constraint phone_inventory_listing_source_check
    check (listing_source in ('Seller / Used', 'Store / New'));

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
  created_at,
  notes,
  listing_source
from public.phone_inventory
where status = 'Approved';

drop function if exists public.approve_old_phone_submission(uuid, text);
create function public.approve_old_phone_submission(
  submission_id uuid,
  public_photo_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  submission public.old_phones%rowtype;
  inventory_id uuid;
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only phone marketplace admins can approve submissions';
  end if;

  select *
  into submission
  from public.old_phones
  where id = submission_id
  for update;

  if not found then
    raise exception 'Phone submission not found';
  end if;

  if submission.status <> 'Pending' then
    raise exception 'Only pending phone submissions can be approved';
  end if;

  if public_photo_url is not null
    and public_photo_url !~ '^https://qnuyqbdiimqczmbelmux\.supabase\.co/storage/v1/object/public/approved-phone-photos/'
  then
    raise exception 'Approved phone photo must be uploaded to the approved phone photos bucket';
  end if;

  insert into public.phone_inventory (
    brand,
    model,
    storage_capacity,
    condition,
    price,
    image_url,
    notes,
    listing_source,
    status
  )
  values (
    submission.brand,
    submission.model,
    submission.storage_capacity,
    submission.condition,
    submission.expected_price,
    public_photo_url,
    submission.notes,
    submission.listing_source,
    'Approved'
  )
  returning id into inventory_id;

  update public.old_phones
  set status = 'Approved'
  where id = submission.id;

  return inventory_id;
end;
$$;

revoke all on function public.approve_old_phone_submission(uuid, text) from public, anon;
grant execute on function public.approve_old_phone_submission(uuid, text) to authenticated;

create or replace function public.create_store_phone_listing(
  p_brand text,
  p_model text,
  p_storage_capacity text,
  p_condition text,
  p_price numeric,
  p_notes text default null,
  p_public_photo_url text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  inventory_id uuid;
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only phone marketplace admins can add store inventory';
  end if;

  if p_brand is null or length(trim(p_brand)) not between 1 and 80 then
    raise exception 'Brand must be between 1 and 80 characters';
  end if;

  if p_model is null or length(trim(p_model)) not between 1 and 120 then
    raise exception 'Model must be between 1 and 120 characters';
  end if;

  if p_storage_capacity is null or length(trim(p_storage_capacity)) not between 1 and 80 then
    raise exception 'Storage/RAM must be between 1 and 80 characters';
  end if;

  if p_condition is null or p_condition not in ('Brand New', 'Like New', 'Excellent', 'Good', 'Fair') then
    raise exception 'Choose a valid phone condition';
  end if;

  if p_price is null or p_price <= 0 or p_price > 10000000 then
    raise exception 'Price must be greater than zero and no more than 10000000';
  end if;

  if p_notes is not null and length(p_notes) > 1000 then
    raise exception 'Notes must be 1000 characters or fewer';
  end if;

  if p_public_photo_url is not null
    and p_public_photo_url !~ '^https://qnuyqbdiimqczmbelmux\.supabase\.co/storage/v1/object/public/approved-phone-photos/[0-9a-f-]{36}\.(jpg|png|webp)$'
  then
    raise exception 'Phone photo must be uploaded to the approved phone photos bucket';
  end if;

  insert into public.old_phones (
    seller_name,
    seller_phone,
    brand,
    model,
    storage_capacity,
    condition,
    expected_price,
    notes,
    listing_source,
    public_photo_url,
    status
  )
  values (
    'Store / New',
    'Store',
    trim(p_brand),
    trim(p_model),
    trim(p_storage_capacity),
    p_condition,
    p_price,
    nullif(trim(p_notes), ''),
    'Store / New',
    p_public_photo_url,
    'Approved'
  );

  insert into public.phone_inventory (
    brand,
    model,
    storage_capacity,
    condition,
    price,
    image_url,
    notes,
    listing_source,
    status
  )
  values (
    trim(p_brand),
    trim(p_model),
    trim(p_storage_capacity),
    p_condition,
    p_price,
    p_public_photo_url,
    nullif(trim(p_notes), ''),
    'Store / New',
    'Approved'
  )
  returning id into inventory_id;

  return inventory_id;
end;
$$;

revoke all on function public.create_store_phone_listing(text, text, text, text, numeric, text, text) from public, anon;
grant execute on function public.create_store_phone_listing(text, text, text, text, numeric, text, text) to authenticated;
