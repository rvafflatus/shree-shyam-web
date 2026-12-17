import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  HeartPulse,
  Leaf,
  PawPrint,
  ShieldCheck,
  Wheat,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Shree Shyam Goshala | Gau Seva & Cattle Care',
  description:
    'Discover Shree Shyam Goshala and explore a digital workspace for cattle care, fodder, staff attendance, Gau Daan and seva management.',
}

const sevaAreas = [
  {
    icon: PawPrint,
    title: 'Cattle care',
    hindi: 'गौवंश सेवा',
    description: 'Keep cattle profiles, shed details, health notes and vaccination history together.',
  },
  {
    icon: Wheat,
    title: 'Fodder & daily seva',
    hindi: 'चारा एवं सेवा',
    description: 'Follow Hara Chara, Bhusa and essential supplies from store inward to shed issue.',
  },
  {
    icon: HeartPulse,
    title: 'Wellness & people',
    hindi: 'स्वास्थ्य एवं सेवा दल',
    description: 'Coordinate veterinary follow-ups and daily Gwala and worker attendance.',
  },
]

export default function ShreeShyamGoshalaPage() {
  return (
    <main className="min-h-screen bg-[#f7f8f4] text-[#24372f]">
      <header className="border-b border-[#e6e9e1] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="Shree Shyam home">
            <span className="grid size-11 place-items-center rounded-2xl bg-[#f8f2e7] text-[#986e33]"><PawPrint size={22} /></span>
            <span><b className="block text-base font-extrabold tracking-tight text-slate-950 sm:text-lg">Shree Shyam</b><small className="text-[9px] font-bold uppercase tracking-[.16em] text-[#7b8b7e]">Goshala · Gau Seva</small></span>
          </Link>
          <nav aria-label="Goshala page navigation" className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#seva" className="transition hover:text-emerald-800">Seva & care</a>
            <a href="#management" className="transition hover:text-emerald-800">Management software</a>
            <Link href="/" className="transition hover:text-emerald-800">Shree Shyam home</Link>
          </nav>
          <Link href="/goshala/login" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#174e42] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#123e34] sm:px-4 sm:text-sm">
            <span className="hidden sm:inline">Open demo software</span><span className="sm:hidden">Demo software</span><ArrowRight size={15} />
          </Link>
        </div>
      </header>

      <section className="relative isolate overflow-hidden bg-[#102f2a] text-white">
        <div aria-hidden="true" className="absolute -left-28 -top-32 size-[25rem] rounded-full bg-emerald-500/15 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-48 right-0 size-[32rem] rounded-full bg-amber-400/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/20 bg-amber-200/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.17em] text-amber-100 sm:text-xs">
              <Leaf size={14} /> Compassionate Gau Seva
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Shree Shyam
              <span className="mt-1 block text-amber-200">Goshala</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base sm:leading-8">
              A thoughtful home for Gau Seva, supported by organized cattle care, daily operations and transparent records.
              Explore the Goshala management demo built for the people who serve every day.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/goshala/login" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-[#18362c] shadow-lg shadow-black/15 transition hover:bg-amber-200">
                Explore demo software <ArrowRight size={17} />
              </Link>
              <a href="#seva" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/5">
                Discover our approach
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-emerald-50/75">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={15} className="text-amber-200" /> Care records</span>
              <span className="inline-flex items-center gap-2"><Wheat size={15} className="text-amber-200" /> Fodder tracking</span>
              <span className="inline-flex items-center gap-2"><HeartPulse size={15} className="text-amber-200" /> Staff & seva</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[520px]">
            <div aria-hidden="true" className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-amber-200/15 to-emerald-400/10 blur-2xl" />
            <div className="relative overflow-hidden rounded-[1.6rem] border border-white/15 bg-[#f9faf6] p-4 text-[#24372f] shadow-2xl shadow-black/25 sm:p-6">
              <div className="flex items-center justify-between gap-3 border-b border-[#e8ebe4] pb-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-[#eaf4eb] text-[#397d57]"><PawPrint size={21} /></span>
                  <span><b className="block text-sm">Goshala Management</b><small className="text-[10px] text-slate-500">A glimpse of the demo workspace</small></span>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-bold text-amber-800">SAMPLE</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <article className="rounded-xl border border-[#e7ebe4] bg-white p-3.5">
                  <span className="text-[9px] font-semibold text-slate-500">Cattle registry</span>
                  <b className="mt-2 block text-2xl tracking-tight">8 <small className="text-xs font-medium text-slate-500">profiles</small></b>
                  <span className="mt-1 block text-[9px] text-[#548164]">RFID · QR · INAPH</span>
                </article>
                <article className="rounded-xl border border-[#e7ebe4] bg-white p-3.5">
                  <span className="text-[9px] font-semibold text-slate-500">Daily operations</span>
                  <b className="mt-2 block text-2xl tracking-tight">5 <small className="text-xs font-medium text-slate-500">modules</small></b>
                  <span className="mt-1 block text-[9px] text-[#548164]">Care · stock · staff · seva</span>
                </article>
              </div>
              <div className="mt-3 rounded-xl border border-[#e7ebe4] bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <span><b className="block text-xs">Seva at a glance</b><small className="text-[9px] text-slate-500">Sample dashboard overview</small></span>
                  <span className="grid size-8 place-items-center rounded-lg bg-[#fbf4e8] text-[#a17a3e]"><HeartPulse size={16} /></span>
                </div>
                <div className="mt-4 flex h-16 items-end gap-2 border-b border-[#edf0e9] px-1">
                  {[48, 69, 55, 82, 61, 93, 72, 86, 66, 78, 56, 88].map((height, index) => (
                    <span key={index} className="flex-1 rounded-t-sm bg-gradient-to-t from-[#39805d] to-[#93c49b]" style={{ height: `${height}%` }} />
                  ))}
                </div>
                <div className="mt-2 flex justify-between text-[8px] text-slate-400"><span>Care & wellbeing</span><span>Sample activity</span></div>
              </div>
              <p className="mt-3 text-center text-[9px] text-slate-400">Illustrative sample data · not live Goshala statistics</p>
            </div>
          </div>
        </div>
      </section>

      <section id="seva" className="scroll-mt-8 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex rounded-full border border-[#dce9dd] bg-white px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#397653]">Seva with care</span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-[#23372d] sm:text-4xl">Every detail supports Gau Seva</h2>
            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              Keep everyday responsibilities clear—from each animal&apos;s care history to the resources and people that make seva possible.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {sevaAreas.map(({ icon: Icon, title, hindi, description }) => (
              <article key={title} className="rounded-2xl border border-[#e5e9e1] bg-white p-6 shadow-[0_8px_30px_-24px_rgba(27,65,41,.35)]">
                <span className="grid size-11 place-items-center rounded-xl bg-[#eff6ef] text-[#397d57]"><Icon size={21} /></span>
                <p className="mt-5 text-[9px] font-bold uppercase tracking-[.14em] text-[#8b9b8e]">{hindi}</p>
                <h3 className="mt-1 text-lg font-bold text-[#2b4034]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="management" className="scroll-mt-8 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 rounded-3xl bg-[#174e42] p-7 text-white sm:p-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold uppercase tracking-[.17em] text-amber-200">Goshala Management Demo</span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">See the seva workspace in action.</h2>
            <p className="mt-3 text-sm leading-6 text-emerald-50/75">
              Explore the sample dashboard for cattle registry, fodder inventory, staff attendance, Gau Daan and expense tracking.
            </p>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/goshala/login" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-300 px-5 py-3 text-sm font-bold text-[#18362c] transition hover:bg-amber-200">
              Launch demo <ArrowRight size={16} />
            </Link>
            <Link href="/goshala/register" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/5">
              Register a Goshala
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e6e9e1] bg-white px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-slate-500 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Shree Shyam · Goshala</span>
          <div className="flex flex-wrap gap-5">
            <Link href="/" className="transition hover:text-emerald-800">Shree Shyam home</Link>
            <Link href="/goshala/login" className="transition hover:text-emerald-800">Goshala demo software</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
