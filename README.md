This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Accounting Demo Access Setup

The accounting workspace uses Supabase Auth. Demo users sign in with the configured demo account and can read accounting data; database policies allow writes for staff users with the trusted `app_metadata.accounting_role` claim set to `admin` and for `rv.afflatus2026@gmail.com`.

Before deploying the demo login:

1. Create a Supabase Auth user with the demo email (defaults to `demo@shreeshyams.in`) and set its **app metadata** to `{"accounting_role":"demo"}`.
2. Set `NEXT_PUBLIC_DEMO_EMAIL` (optional) and `NEXT_PUBLIC_DEMO_PASSWORD` in the deployment environment. These are delivered to the browser, so the demo password is public; use a dedicated demo account with no admin claim and never reuse a staff password.
3. Apply `supabase/migrations/20261113120000_secure_accounting_demo_access.sql` after the accounting tables (`invoices`, `parties`, `items`, `purchase_invoices`, and `leads`) exist, then apply `supabase/migrations/20261127173000_grant_accounting_admin_email.sql` to grant admin write access to `rv.afflatus2026@gmail.com`.
4. Create staff users in Supabase Auth and set their **app metadata** to include `{"accounting_role":"admin"}`. Do not set this in user metadata or expose an admin/service-role key in the browser.

If the demo account credentials are missing or invalid, or the database migration has not been applied, the login and data access errors are shown in the UI.

## Private Resort Management

Hotel owners can create accounts at `/resort-signup`; each account gets a separate property and private records. Owners sign in at `/resort-login`. Visiting `/resort-management` without a session opens the hotel sign-in page, and a successful sign-in loads the property linked to that owner's membership. Property memberships and row-level security keep tenant records isolated, while the public `/hotel-demo` remains a separate sample workspace.

Apply these migrations in order: `supabase/migrations/20261208_hotel_pms_demo.sql`, `supabase/migrations/20261211133000_add_private_hotel_owner_access.sql`, `supabase/migrations/20261211190000_multi_tenant_hotel_workspaces.sql`, `supabase/migrations/20261215150000_add_hotel_workspace_setup.sql`, then `supabase/migrations/20261229170000_add_room_qr_ordering.sql` and `supabase/migrations/20261229223000_add_qr_ordering_switch.sql` (room-service QR ordering: off by default; turn it on and print codes from the **Guest QR** tab; guests order at `/order/<token>` while their room is checked in), then `supabase/migrations/20261229230000_add_stay_pins.sql` (ordering also needs a 4-digit PIN, created at each check-in, shown under the room's code in **Guest QR**, and locked after 5 wrong tries until staff make a new one). In Supabase Auth URL Configuration, allow the deployed `/resort-management` and `/reset-password` URLs (and their local equivalents when developing) as redirects. After signup, owners confirm their email if email confirmation is enabled, then sign in at `/resort-login`.

On first sign-in, owners complete a private hotel setup form with property details, operating times, and their actual room inventory. The setup saves the profile and room rows together and does not copy the public demo's sample inventory. The current invoice is explicitly a preview, not a tax document, so do not use it as an official GST invoice.

The Reports clock, today's recorded revenue, and payment timestamps in the night-audit CSV use Indian Standard Time (Asia/Kolkata), regardless of the device time zone. Reports can be filtered by stay dates, room, current room category, booking status, source, payment mode, and guest details. The inclusive date range selects bookings that overlap those days; a booking's checkout day is excluded. It includes all payments linked to matching bookings, regardless of payment date; selecting a payment mode limits the shown payments to that mode.

The room charges and extras cover whole bookings, including cancelled ones, rather than amounts prorated to the selected dates. Payments received are not profit or refund-adjusted revenue. Estimated balances use all payment modes and exclude cancelled bookings; balances are unavailable where transactions cannot be reliably linked or the booking's recorded paid amount disagrees with linked payments. Unlinked payments and orders are excluded from booking totals and counted separately. Current categories and expected arrival times are shown where available; actual historical check-in and checkout times are not recorded. The filtered booking CSV is separate from the all-record night-audit CSV, and the report is not an accounting statement or tax invoice.

The room folio shows each payment linked to the current booking with its amount, mode and timestamp in IST. In Reports, expand a booking's payment count for its matching payment history; the payment-mode filter applies to this list. When recording a previous room balance after checkout, staff must select the correct checked-out booking or explicitly mark the payment unlinked. Payments without a reliable booking link appear separately across the hotel and are not attributed to a guest.

The hotel dashboard language selector offers English, Hindi, Gujarati, and Bengali. English is the default; the selected language is saved in the current browser, not in the hotel account. The front desk overview and navigation are translated, while some forms, other screens, messages, and assistant responses are not yet translated.

In Guest QR, open **Menu Management** to add or edit the property's dishes, categories, prices, vegetarian status, and availability. Available dishes appear in the guest menu; unavailable dishes are hidden without changing past orders. The Hindi name is optional and defaults to the dish name. Menu changes in private workspaces are saved to the property's existing Supabase menu table. The Guest QR screen remains a dashboard preview, not a separate scannable guest portal.

## Goshala Management

The public Goshala information page is at `/shree-shyam-goshala`; its demo software link opens `/goshala/login`. Registration at `/goshala/register` creates a private owner workspace; the protected `/goshala` dashboard resolves the signed-in owner's membership and tenant. Apply `supabase/migrations/20261217120000_create_goshala_management.sql` to enable Goshala accounts, tenant-scoped cattle, inventory, staff, attendance, donations and expenses with row-level security. Add `/goshala` and `/reset-password` (and local equivalents) to Supabase Auth's allowed redirect URLs.

The login screen includes a presentation-only demo account: `demo@goshala.in` / `GoshalaDemo@2026`. It opens isolated sample data stored only in the current browser session; demo changes are not persisted. Real owner accounts use Supabase email/password authentication and the Goshala database policies. The 80G receipt is a preview only, not a statutory tax certificate; verify trust registration and required disclosures before issuing real receipts.

## Password Recovery

The login page includes a password reset flow. In Supabase, add the app's reset route to **Authentication → URL Configuration → Redirect URLs** for each environment, such as `http://localhost:3000/reset-password` for local development and `https://your-domain/reset-password` for production. Recovery emails must also be enabled and deliverable in the project's email settings.

## Phone Marketplace Admin

The admin review page is available at `/admin/phones`. Apply the phone marketplace migrations in order: `20261202161000_create_phone_marketplace.sql`, `20261202173000_add_phone_approval_workflow.sql`, `20261203140000_add_pending_phone_deletion.sql`, then `20261203150000_add_approved_phone_deletion.sql`. Admins can approve and publish pending submissions, permanently delete pending submissions or approved listings, and see the approved listings that appear in Buy Phones.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
