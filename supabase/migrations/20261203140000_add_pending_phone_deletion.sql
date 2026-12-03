drop function if exists public.delete_pending_old_phone_submission(uuid);
create function public.delete_pending_old_phone_submission(submission_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  submission public.old_phones%rowtype;
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only phone marketplace admins can delete submissions';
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
    raise exception 'Only pending phone submissions can be deleted';
  end if;

  delete from public.old_phones
  where id = submission.id;

  return submission.photo_path;
end;
$$;

revoke all on function public.delete_pending_old_phone_submission(uuid) from public, anon;
grant execute on function public.delete_pending_old_phone_submission(uuid) to authenticated;

drop policy if exists admin_delete_old_phone_photos on storage.objects;
create policy admin_delete_old_phone_photos
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'old-phone-photos'
    and (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  );
