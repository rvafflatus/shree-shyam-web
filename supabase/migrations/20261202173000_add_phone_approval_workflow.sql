grant select on table public.old_phones to authenticated;

drop policy if exists admin_read_old_phones on public.old_phones;
create policy admin_read_old_phones
  on public.old_phones
  for select
  to authenticated
  using (
    coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
    or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
  );

drop policy if exists admin_read_old_phone_photos on storage.objects;
create policy admin_read_old_phone_photos
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'old-phone-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'approved-phone-photos',
  'approved-phone-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists admin_upload_approved_phone_photos on storage.objects;
create policy admin_upload_approved_phone_photos
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'approved-phone-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

drop policy if exists admin_delete_approved_phone_photos on storage.objects;
create policy admin_delete_approved_phone_photos
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'approved-phone-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );

drop function if exists public.approve_old_phone_submission(uuid);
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
    status
  )
  values (
    submission.brand,
    submission.model,
    submission.storage_capacity,
    submission.condition,
    submission.expected_price,
    public_photo_url,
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
