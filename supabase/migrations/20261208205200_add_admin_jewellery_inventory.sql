drop policy if exists public_submit_pending_artificial_jewellery
  on public.artificial_jewellery_submissions;
revoke insert on table public.artificial_jewellery_submissions from anon, authenticated;

drop policy if exists public_upload_artificial_jewellery_photos on storage.objects;

create or replace function public.create_admin_artificial_jewellery_listing(
  p_title text,
  p_jewellery_type text,
  p_material text,
  p_finish_color text,
  p_occasion text,
  p_price numeric,
  p_quantity integer,
  p_listing_type text,
  p_description text,
  p_seller_name text,
  p_seller_phone text,
  p_whatsapp_number text,
  p_public_photo_urls text[]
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
    raise exception 'Only jewellery marketplace admins can add inventory';
  end if;

  if p_title is null or length(trim(p_title)) not between 1 and 120 then
    raise exception 'Product title must be between 1 and 120 characters';
  end if;

  if p_jewellery_type is null
    or p_jewellery_type not in ('Necklace', 'Earrings', 'Bangles', 'Ring', 'Bridal Set', 'Anklet', 'Other')
  then
    raise exception 'Choose a valid jewellery type';
  end if;

  if p_material is null
    or p_material not in ('Gold-Plated', 'Oxidized Silver', 'Kundan', 'Pearl', 'American Diamond', 'Other')
  then
    raise exception 'Choose a valid material';
  end if;

  if p_finish_color is not null and length(p_finish_color) > 60 then
    raise exception 'Color must be 60 characters or fewer';
  end if;

  if p_occasion is not null and length(p_occasion) > 80 then
    raise exception 'Occasion must be 80 characters or fewer';
  end if;

  if p_price is null or p_price <= 0 or p_price > 10000000 then
    raise exception 'Price must be greater than zero and no more than 10000000';
  end if;

  if p_quantity is null or p_quantity not between 1 and 100000 then
    raise exception 'Quantity must be between 1 and 100000';
  end if;

  if p_listing_type is null or p_listing_type not in ('New', 'Wholesale', 'Retail') then
    raise exception 'Choose a valid listing type';
  end if;

  if p_description is not null and length(p_description) > 1000 then
    raise exception 'Description must be 1000 characters or fewer';
  end if;

  if p_seller_name is null or length(trim(p_seller_name)) not between 1 and 120 then
    raise exception 'Seller name must be between 1 and 120 characters';
  end if;

  if p_seller_phone is null or length(trim(p_seller_phone)) not between 1 and 20 then
    raise exception 'Seller phone must be between 1 and 20 characters';
  end if;

  if p_whatsapp_number is not null and length(trim(p_whatsapp_number)) not between 1 and 20 then
    raise exception 'WhatsApp number must be between 1 and 20 characters';
  end if;

  if p_public_photo_urls is null
    or cardinality(p_public_photo_urls) not between 1 and 5
    or exists (
      select 1
      from unnest(p_public_photo_urls) as urls(photo_url)
      where urls.photo_url !~ '^https://qnuyqbdiimqczmbelmux\.supabase\.co/storage/v1/object/public/approved-artificial-jewellery-photos/[0-9a-f-]{36}/[0-9a-f-]{36}\.(jpg|png|webp)$'
    )
  then
    raise exception 'Upload between 1 and 5 photos to the approved jewellery photos bucket';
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
    trim(p_title),
    p_jewellery_type,
    p_material,
    nullif(trim(p_finish_color), ''),
    nullif(trim(p_occasion), ''),
    p_price,
    p_quantity,
    p_listing_type,
    nullif(trim(p_description), ''),
    trim(p_seller_name),
    trim(p_seller_phone),
    nullif(trim(p_whatsapp_number), ''),
    p_public_photo_urls,
    'Approved'
  )
  returning id into inventory_id;

  return inventory_id;
end;
$$;

revoke all on function public.create_admin_artificial_jewellery_listing(
  text, text, text, text, text, numeric, integer, text, text, text, text, text, text[]
) from public, anon;
grant execute on function public.create_admin_artificial_jewellery_listing(
  text, text, text, text, text, numeric, integer, text, text, text, text, text, text[]
) to authenticated;
