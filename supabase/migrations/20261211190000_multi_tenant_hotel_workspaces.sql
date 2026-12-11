create table if not exists public.hotel_property_members (
  property_id uuid not null references public.hotel_properties(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  primary key (property_id, user_id)
);

create unique index if not exists hotel_property_one_owner_idx
  on public.hotel_property_members (user_id)
  where role = 'owner';
create index if not exists hotel_property_members_user_idx
  on public.hotel_property_members (user_id, property_id);

alter table public.hotel_property_members enable row level security;

revoke all on public.hotel_property_members from anon, authenticated;
grant select on public.hotel_property_members to anon, authenticated;

drop policy if exists hotel_property_members_read_self on public.hotel_property_members;
create policy hotel_property_members_read_self on public.hotel_property_members
  for select to authenticated
  using (user_id = auth.uid());

insert into public.hotel_property_members (property_id, user_id, role)
select property_row.id, property_row.id, 'owner'
from public.hotel_properties as property_row
join auth.users as auth_user on auth_user.id = property_row.id
where property_row.id <> '11111111-1111-4111-8111-111111111111'::uuid
  and (
    auth_user.raw_app_meta_data ->> 'accounting_role' = 'admin'
    or lower(coalesce(auth_user.email, '')) = 'rv.afflatus2026@gmail.com'
  )
on conflict (property_id, user_id) do nothing;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.create_hotel_workspace(
  p_user_id uuid,
  p_name text,
  p_city text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  new_property_id uuid := gen_random_uuid();
  clean_name text := nullif(btrim(coalesce(p_name, '')), '');
  clean_city text := nullif(btrim(coalesce(p_city, '')), '');
begin
  if clean_name is null or length(clean_name) > 120 then
    raise exception 'Hotel name must be between 1 and 120 characters.';
  end if;
  if clean_city is null or length(clean_city) > 120 then
    raise exception 'City must be between 1 and 120 characters.';
  end if;
  if exists (
    select 1
    from public.hotel_property_members as membership
    where membership.user_id = p_user_id
      and membership.role = 'owner'
  ) then
    raise exception 'This account already has an owner workspace.';
  end if;

  insert into public.hotel_properties (id, name, city, gstin, currency, default_language)
  values (new_property_id, clean_name, clean_city, '', 'INR', 'hi');

  insert into public.hotel_property_members (property_id, user_id, role)
  values (new_property_id, p_user_id, 'owner');

  return new_property_id;
end;
$function$;

create or replace function public.create_hotel_property(p_name text, p_city text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Sign in is required to create a hotel workspace.';
  end if;

  return private.create_hotel_workspace(current_user_id, p_name, p_city);
end;
$function$;

revoke all on function public.create_hotel_property(text, text) from public, anon;
grant execute on function public.create_hotel_property(text, text) to authenticated;

create or replace function public.handle_hotel_owner_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.raw_user_meta_data ->> 'hotel_signup' = 'true' then
    perform private.create_hotel_workspace(
      new.id,
      new.raw_user_meta_data ->> 'hotel_name',
      new.raw_user_meta_data ->> 'hotel_city'
    );
  end if;
  return new;
end;
$function$;

revoke all on function public.handle_hotel_owner_signup() from public, anon, authenticated;
drop trigger if exists on_hotel_owner_signup on auth.users;
create trigger on_hotel_owner_signup
  after insert on auth.users
  for each row execute function public.handle_hotel_owner_signup();

drop policy if exists hotel_demo_property_access on public.hotel_properties;
create policy hotel_demo_property_access on public.hotel_properties
  for all to anon, authenticated
  using (
    id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_properties.id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_properties.id
        and membership.user_id = auth.uid()
    )
  );

drop policy if exists hotel_demo_rooms_access on public.hotel_rooms;
create policy hotel_demo_rooms_access on public.hotel_rooms
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_rooms.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_rooms.property_id
        and membership.user_id = auth.uid()
    )
  );

drop policy if exists hotel_demo_reservations_access on public.hotel_reservations;
create policy hotel_demo_reservations_access on public.hotel_reservations
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_reservations.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_reservations.property_id
        and membership.user_id = auth.uid()
    )
  );

drop policy if exists hotel_demo_menu_access on public.hotel_menu_items;
create policy hotel_demo_menu_access on public.hotel_menu_items
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_menu_items.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_menu_items.property_id
        and membership.user_id = auth.uid()
    )
  );

drop policy if exists hotel_demo_orders_access on public.hotel_food_orders;
create policy hotel_demo_orders_access on public.hotel_food_orders
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_food_orders.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_food_orders.property_id
        and membership.user_id = auth.uid()
    )
  );

drop policy if exists hotel_demo_payments_access on public.hotel_payments;
create policy hotel_demo_payments_access on public.hotel_payments
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_payments.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_payments.property_id
        and membership.user_id = auth.uid()
    )
  );

drop policy if exists hotel_demo_reminders_access on public.hotel_whatsapp_logs;
create policy hotel_demo_reminders_access on public.hotel_whatsapp_logs
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_whatsapp_logs.property_id
        and membership.user_id = auth.uid()
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or exists (
      select 1
      from public.hotel_property_members as membership
      where membership.property_id = hotel_whatsapp_logs.property_id
        and membership.user_id = auth.uid()
    )
  );
