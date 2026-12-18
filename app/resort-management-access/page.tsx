import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Hotel, KeyRound, LogIn, UserPlus } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Hotel & Resort Management Software | Shree Shyam',
  description: 'Try the hotel and resort management demo, sign in, or create a private workspace.',
}

const accessOptions = [
  {
    title: 'Try the software demo',
    description: 'Explore the hotel management dashboard with sample rooms, bookings, and reports.',
    detail: 'Demo PIN: 1111',
    href: '/hotel-demo',
    action: 'Open demo',
    icon: KeyRound,
    featured: true,
  },
  {
    title: 'Sign in to your workspace',
    description: 'Continue to the private management workspace for your resort or hotel.',
    detail: 'For existing owners',
    href: '/resort-login',
    action: 'Sign in',
    icon: LogIn,
    featured: false,
  },
  {
    title: 'Create a new workspace',
    description: 'Register your property and create an owner account to get started.',
    detail: 'For new properties',
    href: '/resort-signup',
    action: 'Create workspace',
    icon: UserPlus,
    featured: false,
  },
]

export default function ResortManagementAccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-white sm:px-6">
      <section className="w-full max-w-5xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Shree Shyam home
        </Link>

        <div className="mx-auto mt-10 max-w-2xl text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-400 text-slate-950">
            <Hotel size={26} aria-hidden="true" />
          </span>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Hotel &amp; Resort Management
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            How would you like to continue?
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-300 sm:text-base">
            Try the sample software, sign in to your existing workspace, or set up a new property.
          </p>
        </div>

        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {accessOptions.map(({ title, description, detail, href, action, icon: Icon, featured }) => (
            <article
              key={href}
              className={`flex flex-col rounded-2xl border p-6 ${
                featured
                  ? 'border-amber-300/50 bg-amber-300/10'
                  : 'border-white/10 bg-white/5'
              }`}
            >
              <span className={`flex size-11 items-center justify-center rounded-xl ${
                featured ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-amber-300'
              }`}>
                <Icon size={21} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-lg font-semibold">{title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-300">{description}</p>
              <p className={`mt-4 text-xs font-semibold ${featured ? 'text-amber-200' : 'text-slate-400'}`}>
                {detail}
              </p>
              <Link
                href={href}
                className={`mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                  featured
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'bg-white/10 text-white hover:bg-white/15'
                }`}
              >
                {action}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>

        <p className="mt-7 text-center text-xs text-slate-400">
          Looking for the public resort website example?{' '}
          <Link href="/resort-demo" className="font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200">
            View the resort website demo
          </Link>
        </p>
      </section>
    </main>
  )
}
