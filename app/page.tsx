import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Mail, Phone } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import {
  Briefcase,
  Building2,
  Calculator,
  CircuitBoard,
  Code2,
  Globe,
  Heart,
  Hotel,
  IdCard,
  Plane,
  ShoppingBag,
  Sun,
  UsersRound,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Shree Shyam | Software Solutions & Website Development",
  description:
    "Modern software solutions, business websites, web portals, and digital services by Shree Shyam in Tonk, Rajasthan.",
};

const WHATSAPP_NUMBER = "919782147688";

const services = [
  {
    id: "crm-software",
    title: "CRM Software",
    description:
      "Organize customer details, follow-ups, and sales activity in a single workspace.",
    message:
      "Hello Shree Shyam, I am interested in CRM software for my business.",
    category: "Business software",
    image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=900&q=85",
    icon: UsersRound,
    gradient: "from-violet-900 via-purple-700 to-indigo-500",
  },
  {
    id: "travel-website",
    title: "Travel Website Development",
    description:
      "Showcase trips and accept enquiries through a travel website built for your brand.",
    message:
      "Hello Shree Shyam, I am interested in a travel website for my business.",
    category: "Travel technology",
    image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=85",
    icon: Globe,
    gradient: "from-cyan-900 via-blue-700 to-teal-500",
  },
  {
    id: "custom-accounting-software",
    title: "Customized Accounting Software",
    description:
      "Streamline billing, accounts, and reports with software tailored to your business.",
    message:
      "Hello Shree Shyam, I would like to discuss customized accounting software.",
    category: "Business software",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=900&q=85",
    icon: Calculator,
    gradient: "from-blue-900 via-indigo-700 to-sky-500",
  },
  {
    id: "gst-business",
    title: "GST & Accounting Software",
    description:
      "Manage GST billing, returns, accounting, tax records, compliance reports, and business transactions.",
    message: "Hello Shree Shyam, I am interested in GST & Accounting Software.",
    category: "Finance software",
    image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=900&q=85",
    icon: Briefcase,
    gradient: "from-blue-800 via-blue-700 to-indigo-500",
  },
  {
    id: "solar",
    title: "Solar Installation Software",
    description:
      "Manage solar leads, project sites, quotations, subsidies, installation work, and customer records.",
    message: "Hello Shree Shyam, I am interested in Solar Installation Software.",
    category: "Clean-energy software",
    image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=900&q=85",
    icon: Sun,
    gradient: "from-amber-500 via-orange-500 to-rose-500",
  },
  {
    id: "e-mitra",
    title: "e-Mitra Service Portal",
    description:
      "A searchable portal for citizen applications, document forms, certificates, and official service links.",
    message: "Hello Shree Shyam, I am interested in an e-Mitra Service Portal.",
    category: "Citizen-service software",
    image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85",
    icon: IdCard,
    gradient: "from-cyan-700 via-sky-600 to-blue-500",
  },
  {
    id: "property",
    title: "Property Management Software",
    description:
      "Manage properties, buyers, sellers, enquiries, documentation, availability, and follow-ups.",
    message: "Hello Shree Shyam, I am interested in Property Management Software.",
    category: "Real-estate software",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=85",
    icon: Building2,
    gradient: "from-emerald-800 via-emerald-600 to-teal-400",
  },
  {
    id: "web-design",
    title: "Modern Software & Website Development",
    description:
      "Business websites, custom portals, and mobile-ready software tailored to your workflow.",
    message:
      "Hello Shree Shyam, I am looking for modern software or website development services.",
    category: "Technology",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85",
    icon: Code2,
    gradient: "from-violet-800 via-purple-700 to-fuchsia-500",
  },
  {
    id: "hotel-management-software",
    title: "Hotel Management Software",
    description:
      "Manage bookings, guests, rooms, and daily hotel operations in one place.",
    message:
      "Hello Shree Shyam, I am interested in hotel management software.",
    category: "Hospitality technology",
    image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=85",
    icon: Hotel,
    gradient: "from-amber-800 via-orange-700 to-rose-500",
  },
  {
    id: "pcb-design",
    title: "PCB Designing Software",
    description:
      "Plan PCB projects, schematics, components, layouts, approvals, revisions, and prototyping work.",
    message:
      "Hello Shree Shyam, I am interested in PCB Designing Software.",
    category: "Electronics software",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85",
    icon: CircuitBoard,
    gradient: "from-teal-800 via-emerald-700 to-lime-500",
  },
  {
    id: "wedding",
    title: "Wedding Planning Software",
    description:
      "Organize weddings, venues, vendors, budgets, guests, schedules, and celebration tasks.",
    message: "Hello Shree Shyam, I would like to discuss Wedding Planning Software.",
    category: "Event-management software",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=85",
    icon: Heart,
    gradient: "from-rose-700 via-pink-600 to-amber-400",
  },
  {
    id: "travel",
    title: "Tour & Travel Software",
    description:
      "Manage packages, bookings, itineraries, enquiries, payments, agents, and travel customers.",
    message: "Hello Shree Shyam, I am interested in Tour & Travel Software.",
    category: "Travel software",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=85",
    icon: Plane,
    gradient: "from-teal-800 via-cyan-700 to-sky-400",
  },
  {
    id: "shop",
    title: "Online Shop",
    description:
      "Browse electronics, home essentials, accessories, and everyday products.",
    category: "E-commerce",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=85",
    icon: ShoppingBag,
    gradient: "from-orange-700 via-amber-600 to-yellow-400",
    href: "/shop",
  },
] as const;

const platformCategories = [
  {
    title: "Business Software",
    eyebrow: "Workspaces",
    description: "Accounting, billing, reports and operational tools for growing businesses.",
    icon: Calculator,
    gradient: "from-blue-700 to-indigo-700",
    links: [
      { label: "Accounting workspace", href: "/login" },
      { label: "Lead and invoice tools", href: "/admin/accounting" },
    ],
  },
  {
    title: "Online Shop",
    eyebrow: "Marketplaces",
    description: "Browse and manage phones, jewellery and personalized product collections.",
    icon: ShoppingBag,
    gradient: "from-amber-600 to-orange-700",
    links: [
      { label: "Shop home", href: "/shop" },
      { label: "Phones", href: "/phones" },
      { label: "Jewellery", href: "/artificial-jewellery" },
      { label: "Custom products", href: "/customized-products" },
    ],
  },
  {
    title: "e-Mitra & Documents",
    eyebrow: "Citizen Services",
    description: "Search services and prepare commonly used income, domicile and caste forms.",
    icon: IdCard,
    gradient: "from-cyan-700 to-blue-700",
    links: [
      { label: "All service portals", href: "/services" },
      { label: "Fillable forms", href: "/services" },
    ],
  },
  {
    title: "Hotel & Resort",
    eyebrow: "Hospitality Software",
    description: "Private hotel management, bookings, reports and QR room service tools.",
    icon: Hotel,
    gradient: "from-violet-700 to-fuchsia-700",
    links: [
      { label: "Software demo", href: "/hotel-demo" },
      { label: "Owner sign in", href: "/resort-login" },
      { label: "Create workspace", href: "/resort-signup" },
    ],
  },
  {
    title: "Goshala",
    eyebrow: "Gau Seva",
    description: "Explore the Goshala story or manage cattle, inventory, staff and donations.",
    icon: Heart,
    gradient: "from-emerald-700 to-teal-700",
    links: [
      { label: "Goshala website", href: "/shree-shyam-goshala" },
      { label: "Management demo", href: "/goshala?demo=1" },
      { label: "Owner sign in", href: "/goshala/login" },
    ],
  },
  {
    title: "Website Solutions",
    eyebrow: "Digital Development",
    description: "Custom websites, travel platforms, CRM systems and business software.",
    icon: Code2,
    gradient: "from-slate-700 to-slate-950",
    links: [
      { label: "View development services", href: "/#web-design" },
      { label: "Travel demo", href: "/travel-demo" },
      { label: "Resort website demo", href: "/resort-demo" },
    ],
  },
] as const;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path d="M20.52 3.48A11.83 11.83 0 0 0 12.08 0C5.5 0 .15 5.34.15 11.92c0 2.1.55 4.15 1.59 5.96L.05 24l6.27-1.64a11.9 11.9 0 0 0 5.76 1.47h.01c6.57 0 11.92-5.35 11.92-11.93 0-3.18-1.24-6.17-3.49-8.42ZM12.09 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.98.99-3.63-.23-.37a9.89 9.89 0 0 1-1.52-5.27c0-5.49 4.47-9.96 9.97-9.96a9.9 9.9 0 0 1 7.05 2.92 9.9 9.9 0 0 1 2.91 7.06c0 5.5-4.47 9.96-9.96 9.96Zm5.47-7.46c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.27-.47-2.42-1.5-.9-.8-1.5-1.78-1.67-2.08-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5s1.07 2.9 1.22 3.1c.15.2 2.1 3.2 5.1 4.49.71.3 1.27.49 1.7.63.72.23 1.38.2 1.9.12.58-.09 1.75-.72 2-1.42.25-.7.25-1.3.17-1.42-.08-.13-.27-.2-.57-.35Z" />
    </svg>
  );
}

export default function Home() {
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}`;

  return (
    <div className="home-page min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-100 bg-white">
        <div className="bg-slate-950 text-slate-300">
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <span className="font-medium tracking-wide text-slate-400">
              SHREE SHYAM <span className="px-1.5 text-amber-300">•</span> TONK, RAJASTHAN
            </span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <a className="inline-flex items-center gap-2 transition hover:text-white" href={`tel:+${WHATSAPP_NUMBER}`}>
                <Phone aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />
                +91 97821 47688
              </a>
              <a className="inline-flex items-center gap-2 transition hover:text-white" href="mailto:rv.afflatus@gmail.com">
                <Mail aria-hidden="true" className="h-3.5 w-3.5 text-amber-300" />
                rv.afflatus@gmail.com
              </a>
            </div>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Shree Shyam home">
            <Image src="/logo.png" alt="" width={48} height={48} className="h-12 w-12 shrink-0 object-contain" />
            <span className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
              Shree Shyam
            </span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <Link className="transition hover:text-blue-700" href="/">Home</Link>
            <a className="transition hover:text-blue-700" href="#explore">Categories</a>
            <a className="transition hover:text-blue-700" href="#about">About Us</a>
          </nav>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:px-5"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Contact on WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </a>
        </div>
        <nav aria-label="Mobile main navigation" className="mx-auto flex max-w-7xl justify-center gap-8 px-4 pb-3 text-sm font-medium text-slate-600 md:hidden">
          <Link className="transition hover:text-blue-700" href="/">Home</Link>
          <Link className="transition hover:text-blue-700" href="/#explore">Categories</Link>
          <Link className="transition hover:text-blue-700" href="/#about">About Us</Link>
        </nav>
      </header>

      <main>
        <section className="relative isolate overflow-hidden bg-slate-950 text-white">
          <div
            aria-hidden="true"
            className="absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-blue-600/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-48 right-0 h-[34rem] w-[34rem] rounded-full bg-violet-500/15 blur-3xl"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_0.95fr] lg:gap-10 lg:px-8 lg:py-20">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-amber-200 sm:text-sm">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-amber-300" />
                Shree Shyam Digital Studio · Tonk, Rajasthan
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Modern software.
                <span className="block text-blue-300">Websites built for growth.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                We turn business ideas into polished websites, useful web applications,
                and digital tools designed around the way you work.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href={`${whatsappUrl}?text=${encodeURIComponent("Hello Shree Shyam, I would like to discuss a website or software solution for my business.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                >
                  Discuss your project <span aria-hidden="true">↗</span>
                </a>
                <a
                  href="#web-design"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Explore our services
                </a>
              </div>
              <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-300 sm:text-sm">
                <span>Business websites</span>
                <span>Custom web applications</span>
                <span>Mobile-ready experiences</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[560px]">
              <Image
                src="/images/shree-shyam-digital-solutions.svg"
                alt="Original illustration of a Shree Shyam business website and software dashboard"
                width={920}
                height={760}
                priority
                className="h-auto w-full drop-shadow-2xl"
              />
            </div>
          </div>
        </section>

        <section id="explore" className="scroll-mt-8 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                  Explore Shree Shyam
                </span>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  Every platform, organized by purpose
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-600 sm:text-base">
                Choose a category below to reach the marketplace, software workspace,
                public service, website demo or management platform you need.
              </p>
            </div>

            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {platformCategories.map((category) => (
                <article
                  key={category.title}
                  className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_-24px_rgba(15,23,42,0.45)] transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                >
                  <div className="flex items-center gap-4">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${category.gradient} text-white shadow-sm`}>
                      <category.icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                        {category.eyebrow}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-950">{category.title}</h3>
                    </div>
                  </div>
                  <p className="mt-4 min-h-12 text-sm leading-6 text-slate-600">
                    {category.description}
                  </p>
                  <nav aria-label={`${category.title} pages`} className="mt-5 grid gap-2 border-t border-slate-100 pt-4">
                    {category.links.map((link) => (
                      <Link
                        key={`${category.title}-${link.label}`}
                        href={link.href}
                        className="group/link flex min-h-10 items-center justify-between rounded-lg px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-blue-700"
                      >
                        {link.label}
                        <span aria-hidden="true" className="transition-transform group-hover/link:translate-x-1">→</span>
                      </Link>
                    ))}
                  </nav>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="scroll-mt-8 bg-slate-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-9 max-w-2xl text-center">
              <span className="inline-flex items-center rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-blue-700 shadow-sm">
                How we can help
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Services for every step forward
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
                Practical expertise and personal support for your business, home, and next adventure.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
              {services.map((service, index) => (
                <article
                  key={service.id}
                  id={service.id}
                  className="group scroll-mt-8 flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_4px_18px_-12px_rgba(15,23,42,0.22)] transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/10"
                >
                  <div className={`relative flex h-28 items-center justify-center overflow-hidden bg-gradient-to-br ${service.gradient}`}>
                    <Image
                      src={service.image}
                      alt=""
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <span aria-hidden="true" className="absolute inset-0 bg-slate-950/35" />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-white/15 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm">
                      {service.category}
                    </span>
                    <span className="absolute right-3 top-3 text-[11px] font-semibold text-white/75">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="min-h-10 text-base font-bold leading-5 text-slate-950">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 min-h-10 text-xs leading-5 text-slate-600">
                      {service.description}
                    </p>
                    {"href" in service ? (
                      <Link
                        href={service.href}
                        className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-blue-800 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800"
                      >
                        <service.icon aria-hidden="true" className="h-4 w-4" />
                        Visit Online Shop
                        <span aria-hidden="true" className="ml-auto">→</span>
                      </Link>
                    ) : (
                      <a
                        href={`${whatsappUrl}?text=${encodeURIComponent(service.message)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Contact us about ${service.title}`}
                        className="mt-3 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        Contact now
                        <span aria-hidden="true" className="ml-auto">↗</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="about" className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <span className="text-sm font-bold uppercase tracking-[0.18em] text-amber-600">About Shree Shyam</span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Local expertise, with your goals at the center.
              </h2>
              <p className="mt-3 leading-7 text-slate-600">
                We connect people and businesses with dependable services, straightforward guidance,
                and a team that is ready to help.
              </p>
            </div>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-800 px-5 py-3 font-semibold text-white transition hover:bg-blue-900"
            >
              Get in touch <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>
      </main>

      <SiteFooter />

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Shree Shyam on WhatsApp"
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-green-600 text-white shadow-xl shadow-green-900/25 transition hover:scale-105 hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-700 sm:bottom-7 sm:right-7 sm:h-16 sm:w-16"
      >
        <WhatsAppIcon className="h-7 w-7 sm:h-8 sm:w-8" />
      </a>
    </div>
  );
}