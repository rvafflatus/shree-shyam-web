-- Private Goshala workspaces and tenant-scoped operational records.
-- Presentation sample data is intentionally kept client-side and is not seeded here.

create table if not exists public.goshala_accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 120),
  trustee_name text not null check (length(btrim(trustee_name)) between 1 and 120),
  city_state text not null check (length(btrim(city_state)) between 1 and 120),
  created_at timestamptz not null default now()
);

create table if not exists public.goshala_members (
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  primary key (goshala_id, user_id)
);

create unique index if not exists goshala_one_owner_per_user_idx
  on public.goshala_members (user_id)
  where role = 'owner';
create index if not exists goshala_members_user_idx
  on public.goshala_members (user_id, goshala_id);

create table if not exists public.goshala_cattle (
  id uuid primary key default gen_random_uuid(),
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  tag_id text not null,
  name text not null,
  breed text not null,
  age text not null default '',
  shed text not null,
  status text not null check (status in ('Milking', 'Dry', 'Calf', 'Sick/Quarantined', 'Elderly')),
  health text not null default 'Healthy',
  arrival_source text not null check (arrival_source in ('Born', 'Rescued', 'Surrendered')),
  last_vaccination date,
  lineage text not null default '',
  medical_history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (goshala_id, tag_id),
  unique (goshala_id, id)
);

create table if not exists public.goshala_inventory_items (
  id uuid primary key default gen_random_uuid(),
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  name text not null,
  hindi_name text not null default '',
  unit text not null,
  stock numeric(12, 2) not null default 0 check (stock >= 0),
  reorder_threshold numeric(12, 2) not null default 0 check (reorder_threshold >= 0),
  updated_at timestamptz not null default now(),
  unique (goshala_id, name),
  unique (goshala_id, id)
);

create table if not exists public.goshala_inventory_movements (
  id uuid primary key default gen_random_uuid(),
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  inventory_item_id uuid not null,
  direction text not null check (direction in ('Inward', 'Outward')),
  quantity numeric(12, 2) not null check (quantity > 0),
  note text not null default '',
  created_at timestamptz not null default now(),
  foreign key (goshala_id, inventory_item_id)
    references public.goshala_inventory_items(goshala_id, id) on delete cascade
);

create table if not exists public.goshala_staff (
  id uuid primary key default gen_random_uuid(),
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  name text not null,
  role text not null,
  shift text not null default '',
  status text not null default 'Absent' check (status in ('Present', 'Absent', 'Leave')),
  monthly_salary numeric(12, 2) not null default 0 check (monthly_salary >= 0),
  created_at timestamptz not null default now(),
  unique (goshala_id, id)
);

create table if not exists public.goshala_staff_attendance (
  id uuid primary key default gen_random_uuid(),
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  staff_id uuid not null,
  checked_in_at timestamptz not null default now(),
  location_note text not null default '',
  foreign key (goshala_id, staff_id)
    references public.goshala_staff(goshala_id, id) on delete cascade
);

create table if not exists public.goshala_donations (
  id uuid primary key default gen_random_uuid(),
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  receipt_number text not null,
  donor_name text not null,
  pan text not null default '',
  phone text not null default '',
  amount numeric(12, 2) not null check (amount > 0),
  payment_mode text not null check (payment_mode in ('Cash', 'UPI', 'Bank')),
  purpose text not null default '',
  created_at timestamptz not null default now(),
  unique (goshala_id, receipt_number)
);

create table if not exists public.goshala_expenses (
  id uuid primary key default gen_random_uuid(),
  goshala_id uuid not null references public.goshala_accounts(id) on delete cascade,
  category text not null check (category in ('Fodder', 'Medicines', 'Salaries', 'Electricity', 'Shed Maintenance')),
  description text not null,
  amount numeric(12, 2) not null check (amount > 0),
  created_at timestamptz not null default now()
);

create index if not exists goshala_cattle_status_idx
  on public.goshala_cattle (goshala_id, status, shed);
create index if not exists goshala_inventory_movements_created_idx
  on public.goshala_inventory_movements (goshala_id, created_at desc);
create index if not exists goshala_attendance_staff_time_idx
  on public.goshala_staff_attendance (goshala_id, staff_id, checked_in_at desc);
create index if not exists goshala_donations_created_idx
  on public.goshala_donations (goshala_id, created_at desc);
create index if not exists goshala_expenses_created_idx
  on public.goshala_expenses (goshala_id, created_at desc);

alter table public.goshala_accounts enable row level security;
alter table public.goshala_members enable row level security;
alter table public.goshala_cattle enable row level security;
alter table public.goshala_inventory_items enable row level security;
alter table public.goshala_inventory_movements enable row level security;
alter table public.goshala_staff enable row level security;
alter table public.goshala_staff_attendance enable row level security;
alter table public.goshala_donations enable row level security;
alter table public.goshala_expenses enable row level security;

revoke all on public.goshala_accounts, public.goshala_members, public.goshala_cattle,
  public.goshala_inventory_items, public.goshala_inventory_movements, public.goshala_staff,
  public.goshala_staff_attendance, public.goshala_donations, public.goshala_expenses
  from anon, authenticated;

grant select, update on public.goshala_accounts to authenticated;
grant select on public.goshala_members to authenticated;
grant select, insert, update, delete on public.goshala_cattle,
  public.goshala_inventory_items, public.goshala_inventory_movements, public.goshala_staff,
  public.goshala_staff_attendance, public.goshala_donations, public.goshala_expenses
  to authenticated;

create policy goshala_accounts_member_access on public.goshala_accounts
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_accounts.id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_accounts.id
      and membership.user_id = auth.uid()
  ));

create policy goshala_members_read_self on public.goshala_members
  for select to authenticated
  using (user_id = auth.uid());

create policy goshala_cattle_member_access on public.goshala_cattle
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_cattle.goshala_id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_cattle.goshala_id
      and membership.user_id = auth.uid()
  ));

create policy goshala_inventory_items_member_access on public.goshala_inventory_items
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_inventory_items.goshala_id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_inventory_items.goshala_id
      and membership.user_id = auth.uid()
  ));

create policy goshala_inventory_movements_member_access on public.goshala_inventory_movements
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_inventory_movements.goshala_id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_inventory_movements.goshala_id
      and membership.user_id = auth.uid()
  ));

create policy goshala_staff_member_access on public.goshala_staff
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_staff.goshala_id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_staff.goshala_id
      and membership.user_id = auth.uid()
  ));

create policy goshala_staff_attendance_member_access on public.goshala_staff_attendance
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_staff_attendance.goshala_id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_staff_attendance.goshala_id
      and membership.user_id = auth.uid()
  ));

create policy goshala_donations_member_access on public.goshala_donations
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_donations.goshala_id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_donations.goshala_id
      and membership.user_id = auth.uid()
  ));

create policy goshala_expenses_member_access on public.goshala_expenses
  for all to authenticated
  using (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_expenses.goshala_id
      and membership.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.goshala_members as membership
    where membership.goshala_id = goshala_expenses.goshala_id
      and membership.user_id = auth.uid()
  ));

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.create_goshala_workspace(
  p_user_id uuid,
  p_name text,
  p_trustee_name text,
  p_city_state text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  new_goshala_id uuid := gen_random_uuid();
  clean_name text := nullif(btrim(coalesce(p_name, '')), '');
  clean_trustee text := nullif(btrim(coalesce(p_trustee_name, '')), '');
  clean_city_state text := nullif(btrim(coalesce(p_city_state, '')), '');
begin
  if clean_name is null or length(clean_name) > 120 then
    raise exception 'Goshala name must be between 1 and 120 characters.';
  end if;
  if clean_trustee is null or length(clean_trustee) > 120 then
    raise exception 'Trustee or manager name must be between 1 and 120 characters.';
  end if;
  if clean_city_state is null or length(clean_city_state) > 120 then
    raise exception 'City and State must be between 1 and 120 characters.';
  end if;
  if exists (
    select 1 from public.goshala_members as membership
    where membership.user_id = p_user_id and membership.role = 'owner'
  ) then
    raise exception 'This account already has an owner Goshala workspace.';
  end if;

  insert into public.goshala_accounts (id, name, trustee_name, city_state)
  values (new_goshala_id, clean_name, clean_trustee, clean_city_state);

  insert into public.goshala_members (goshala_id, user_id, role)
  values (new_goshala_id, p_user_id, 'owner');

  return new_goshala_id;
end;
$function$;

revoke all on function private.create_goshala_workspace(uuid, text, text, text) from public, anon, authenticated;

create or replace function public.handle_goshala_owner_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.raw_user_meta_data ->> 'goshala_signup' = 'true' then
    perform private.create_goshala_workspace(
      new.id,
      new.raw_user_meta_data ->> 'goshala_name',
      new.raw_user_meta_data ->> 'trustee_name',
      new.raw_user_meta_data ->> 'city_state'
    );
  end if;
  return new;
end;
$function$;

revoke all on function public.handle_goshala_owner_signup() from public, anon, authenticated;
drop trigger if exists on_goshala_owner_signup on auth.users;
create trigger on_goshala_owner_signup
  after insert on auth.users
  for each row execute function public.handle_goshala_owner_signup();
