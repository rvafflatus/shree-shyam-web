import Image from 'next/image'
import Link from 'next/link'

const linkGroups = [
  {
    title: 'Explore',
    links: [
      { label: 'Home', href: '/' },
      { label: 'About Us', href: '/#about' },
      { label: 'Business Services', href: '/#services' },
    ],
  },
  {
    title: 'Shop & Products',
    links: [
      { label: 'Online Shop', href: '/shop' },
      { label: 'Phones', href: '/phones' },
      { label: 'Artificial Jewellery', href: '/artificial-jewellery' },
      { label: 'Customized Products', href: '/customized-products' },
      { label: 'Customized Hoodies', href: '/customized-products/hoodies' },
      { label: 'First-Purchase Coupon', href: '/coupon-form' },
    ],
  },
  {
    title: 'Citizen Services',
    links: [
      { label: 'e-Mitra & Document Portals', href: '/services' },
      { label: 'Income Declaration', href: '/services/aaya-praman-patra' },
      { label: 'Domicile Certificate', href: '/services/mool-niwas' },
      { label: 'Caste Certificate', href: '/services/jaati-praman-patra' },
    ],
  },
  {
    title: 'Demos',
    links: [
      { label: 'Hotel / Resort Management Software', href: '/resort-management-access' },
      { label: 'Resort Website Demo', href: '/resort-demo' },
      { label: 'Travel Website Demo', href: '/travel-demo' },
      { label: 'Shree Shyam Goshala', href: '/shree-shyam-goshala' },
      { label: 'Goshala Management Demo', href: '/goshala?demo=1' },
    ],
  },
  {
    title: 'Workspace Access',
    links: [
      { label: 'B2B Workspace Sign In', href: '/login' },
      { label: 'Resort Manager Sign In', href: '/resort-login' },
      { label: 'Goshala Account Sign In', href: '/goshala/login' },
    ],
  },
]

export default function SiteFooter() {
  return (
    <footer className="mt-auto bg-slate-950 px-4 py-10 text-white sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-[1.25fr_repeat(5,minmax(0,1fr))] lg:gap-6">
          <div>
            <Link href="/" aria-label="Shree Shyam home" className="inline-flex items-center gap-3">
              <Image src="/logo.png" alt="" width={44} height={44} className="h-11 w-11 object-contain" />
              <span className="text-lg font-bold">Shree Shyam</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-slate-400">
              Business, digital, citizen, travel, and Goshala services from Tonk, Rajasthan.
            </p>
            <div className="mt-4 grid gap-2 text-sm text-slate-400">
              <a className="transition hover:text-white" href="tel:+919782147688">+91 97821 47688</a>
              <a className="transition hover:text-white" href="mailto:rv.afflatus@gmail.com">rv.afflatus@gmail.com</a>
            </div>
          </div>

          {linkGroups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">{group.title}</h2>
              <ul className="mt-4 grid gap-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-slate-400 transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-9 border-t border-slate-800 pt-5 text-xs text-slate-500">
          © {new Date().getFullYear()} Shree Shyam. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
