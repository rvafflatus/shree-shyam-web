drop function if exists public.delete_approved_phone_listing(uuid);
create function public.delete_approved_phone_listing(phone_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  approved_phone public.phone_inventory%rowtype;
begin
  if auth.uid() is null
    or not (
      coalesce((auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin', false)
      or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
    )
  then
    raise exception 'Only phone marketplace admins can delete approved listings';
  end if;

  select *
  into approved_phone
  from public.phone_inventory
  where id = phone_id
  for update;

  if not found then
    raise exception 'Approved phone listing not found';
  end if;

  if approved_phone.status <> 'Approved' then
    raise exception 'Only approved phone listings can be deleted here';
  end if;

  delete from public.phone_inventory
  where id = approved_phone.id;

  return approved_phone.image_url;
end;
$$;

revoke all on function public.delete_approved_phone_listing(uuid) from public, anon;
grant execute on function public.delete_approved_phone_listing(uuid) to authenticated;
