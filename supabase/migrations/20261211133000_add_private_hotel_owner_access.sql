drop policy if exists hotel_demo_property_access on public.hotel_properties;
create policy hotel_demo_property_access on public.hotel_properties
  for all to anon, authenticated
  using (
    id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  )
  with check (
    id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  );

drop policy if exists hotel_demo_rooms_access on public.hotel_rooms;
create policy hotel_demo_rooms_access on public.hotel_rooms
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  );

drop policy if exists hotel_demo_reservations_access on public.hotel_reservations;
create policy hotel_demo_reservations_access on public.hotel_reservations
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  );

drop policy if exists hotel_demo_menu_access on public.hotel_menu_items;
create policy hotel_demo_menu_access on public.hotel_menu_items
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  );

drop policy if exists hotel_demo_orders_access on public.hotel_food_orders;
create policy hotel_demo_orders_access on public.hotel_food_orders
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  );

drop policy if exists hotel_demo_payments_access on public.hotel_payments;
create policy hotel_demo_payments_access on public.hotel_payments
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  );

drop policy if exists hotel_demo_reminders_access on public.hotel_whatsapp_logs;
create policy hotel_demo_reminders_access on public.hotel_whatsapp_logs
  for all to anon, authenticated
  using (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  )
  with check (
    property_id = '11111111-1111-4111-8111-111111111111'::uuid
    or (
      property_id = auth.uid()
      and (
        (auth.jwt() -> 'app_metadata' ->> 'accounting_role') = 'admin'
        or lower(coalesce(auth.jwt() ->> 'email', '')) = 'rv.afflatus2026@gmail.com'
      )
    )
  );
