import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  Heart,
  HeartPulse,
  Leaf,
  PawPrint,
  Sun,
  Wheat,
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Shree Shyam Goshala | A Home for Gau Seva',
  description:
    'Step into the imagined world of Shree Shyam Goshala: a warm story of Gau Mata, kind care, fresh fodder and everyday seva.',
}

const dailyCare = [
  {
    icon: Sun,
    title: 'A gentle morning',
    hindi: 'स्नेह भरी सुबह',
    description: 'Sunlight reaches the shed as the day begins with calm voices, fresh water and a warm welcome.',
  },
  {
    icon: Wheat,
    title: 'Fresh Hara Chara',
    hindi: 'हरा चारा और प्यार',
    description: 'A generous helping of green fodder, dry Bhusa and a little extra care for every appetite.',
  },
  {
    icon: HeartPulse,
    title: 'Care in every moment',
    hindi: 'हर पल देखभाल',
    description: 'A quiet check, a kind hand and a comfortable corner in the shade make a world of difference.',
  },
]

const gauFamily = [
  {
    name: 'Gauri',
    breed: 'The gentle greeter',
    story: 'She knows the sound of the morning bell and is always first to welcome the day.',
    initials: 'गा',
  },
  {
    name: 'Nandini',
    breed: 'The leafy connoisseur',
    story: 'Patient and curious, she takes her time choosing the freshest Hara Chara.',
    initials: 'नं',
  },
  {
    name: 'Mohan',
    breed: 'The little explorer',
    story: 'A playful calf with a talent for turning every quiet corner into a new adventure.',
    initials: 'मो',
  },
]

export default function ShreeShyamGoshalaPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf6] text-[#24372f]">
      <header className="sticky top-0 z-30 border-b border-[#e9e7de] bg-[#fffefa]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="Shree Shyam home">
            <Image
              src="/logo.png"
              alt="Shree Shyam logo"
              width={58}
              height={58}
              className="size-12 shrink-0 object-contain sm:size-14"
              priority
            />
            <span className="min-w-0">
              <b className="block truncate text-base font-extrabold tracking-tight text-[#23372d] sm:text-lg">Shree Shyam</b>
              <small className="block text-[9px] font-bold uppercase tracking-[.15em] text-[#718371] sm:text-[10px]">Goshala · गौ सेवा</small>
            </span>
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-7 text-sm font-medium text-[#5d6d61] md:flex">
            <Link href="/" className="transition hover:text-[#286442]">Home</Link>
            <Link href="/#about" className="transition hover:text-[#286442]">About Us</Link>
          </nav>
          <nav aria-label="Mobile main navigation" className="flex items-center gap-4 text-xs font-bold text-[#315d42] md:hidden">
            <Link href="/" className="transition hover:text-[#286442]">Home</Link>
            <Link href="/#about" className="transition hover:text-[#286442]">About Us</Link>
          </nav>
        </div>
      </header>

      <section className="relative isolate min-h-[620px] overflow-hidden bg-[#1a3428] text-white sm:min-h-[690px]">
        <Image
          src="/images/goshala-cows.jpg"
          alt="Cows resting together in an Indian cow shelter, representative photograph"
          fill
          priority
          sizes="100vw"
          className="origin-bottom scale-125 object-cover object-bottom"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#10261c]/90 via-[#142d21]/65 to-[#1b3022]/10" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#14271d]/65 via-transparent to-[#14271d]/10" />
        <div className="relative mx-auto flex min-h-[620px] max-w-7xl items-center px-4 py-16 sm:min-h-[690px] sm:px-6 lg:px-8">
          <div className="max-w-2xl pb-12">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-100/35 bg-[#f7e9be]/15 px-4 py-2 text-[10px] font-bold uppercase tracking-[.17em] text-amber-100 shadow-sm backdrop-blur-sm sm:text-xs">
              <Leaf size={14} /> A story of Gau Seva · गौ सेवा की कहानी
            </span>
            <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-7xl">
              A home of
              <span className="block text-[#f4d99e]">kindness for</span>
              every Gau Mata.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/85 sm:text-base sm:leading-8">
              Welcome to Shree Shyam Goshala — an imagined little sanctuary where every sunrise brings fresh fodder,
              gentle care and the quiet joy of being together.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#our-story" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#f2d794] px-5 py-3 text-sm font-bold text-[#293b2b] shadow-lg shadow-black/15 transition hover:bg-[#f8e6b8]">
                Step inside our story <ArrowRight size={17} />
              </a>
              <Link href="/goshala?demo=1" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20">
                Explore the seva demo <PawPrint size={16} />
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-white/85">
              <span className="inline-flex items-center gap-2"><Heart size={14} className="text-[#f4d99e]" /> Compassion</span>
              <span className="inline-flex items-center gap-2"><Wheat size={14} className="text-[#f4d99e]" /> Nourishment</span>
              <span className="inline-flex items-center gap-2"><PawPrint size={14} className="text-[#f4d99e]" /> Belonging</span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-3 right-4 max-w-[90%] text-right text-[8px] leading-4 text-white/80 sm:right-8 sm:text-[9px]">
          Representative goshala photograph ·{' '}
          <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Gosala_in_Guntur,_India.jpg" target="_blank" rel="noreferrer">Gpics / Wikimedia Commons</a>
          {' '}· <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>
        </div>
      </section>

      <section id="our-story" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e7e4d8] bg-white px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-[#668068]">
              <Leaf size={13} /> Our imagined Goshala
            </span>
            <h2 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-[#273b2f] sm:text-4xl">
              More than a shelter.<br /><span className="text-[#8f7040]">A family under one roof.</span>
            </h2>
          </div>
          <div className="space-y-4 text-sm leading-7 text-[#657167] sm:text-base sm:leading-8">
            <p>
              Picture a peaceful courtyard in Rajasthan. The day starts with the soft shuffle of hooves,
              the rustle of green fodder and familiar voices greeting each member of the herd.
            </p>
            <p>
              In this Shree Shyam Goshala story, every cow has a name, every calf has a safe place to grow,
              and every act of seva — big or small — is given with warmth.
            </p>
            <p className="font-semibold text-[#46654d]">करुणा, सेवा और अपनापन — यही है हमारी कल्पना की गौशाला।</p>
          </div>
        </div>
      </section>

      <section className="bg-[#f1f3eb] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[10px] font-bold uppercase tracking-[.17em] text-[#8c754a]">A day filled with care</span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#273b2f] sm:text-4xl">Little moments make a loving home.</h2>
            <p className="mt-3 text-sm leading-7 text-[#6e796e]">A glimpse into the gentle rhythm of our imagined Goshala.</p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {dailyCare.map(({ icon: Icon, title, hindi, description }) => (
              <article key={title} className="rounded-2xl border border-[#e5e8df] bg-white p-6 shadow-[0_8px_28px_-24px_rgba(27,65,41,.35)]">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#eff5eb] text-[#547c55]"><Icon size={22} /></span>
                <p className="mt-5 text-[9px] font-bold uppercase tracking-[.15em] text-[#a28a61]">{hindi}</p>
                <h3 className="mt-1 text-lg font-bold text-[#304638]">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#748076]">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="gau-family" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[.17em] text-[#8c754a]">Meet the Gau family</span>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#273b2f] sm:text-4xl">Three gentle souls, one happy herd.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-[#778177]">Meet a few imaginary residents of the Shree Shyam Goshala story.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {gauFamily.map((cow) => (
              <article key={cow.name} className="group overflow-hidden rounded-2xl border border-[#e8e7df] bg-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-[#304638]/8">
                <div className="relative flex h-36 items-center justify-center overflow-hidden bg-gradient-to-br from-[#e7efdf] via-[#f5f0df] to-[#e9e5d6]">
                  <span className="absolute -right-7 -top-10 size-40 rounded-full border border-white/70" />
                  <span className="absolute -bottom-16 -left-7 size-44 rounded-full border border-white/60" />
                  <span className="relative grid size-20 place-items-center rounded-full border border-white/80 bg-white/75 text-3xl font-bold text-[#66805e] shadow-sm backdrop-blur">{cow.initials}</span>
                  <PawPrint className="absolute bottom-4 right-5 text-[#9daf92]" size={19} />
                </div>
                <div className="p-5">
                  <span className="text-[9px] font-bold uppercase tracking-[.14em] text-[#a18a62]">{cow.breed}</span>
                  <h3 className="mt-1 text-xl font-bold text-[#304638]">{cow.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#758076]">{cow.story}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="seva" className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-7 overflow-hidden rounded-[1.75rem] bg-[#244c38] p-7 text-white sm:p-10 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.17em] text-[#f2d794]"><Heart size={14} /> Seva begins with kindness</span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">A little care can brighten a whole day.</h2>
            <p className="mt-3 text-sm leading-6 text-emerald-50/80">
              From a bundle of Bhusa to a gentle moment in the shade, every thoughtful gesture belongs in the story of Gau Seva.
            </p>
          </div>
          <Link href="/goshala?demo=1" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#f2d794] px-5 py-3 text-sm font-bold text-[#293b2b] transition hover:bg-[#f8e6b8]">
            Visit the Goshala demo <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[#e9e7de] bg-[#fffefa] px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-xs text-[#7b857a] sm:flex-row sm:items-start">
          <span className="inline-flex items-center gap-2"><PawPrint size={15} className="text-[#a18049]" /> Shree Shyam Goshala · A story of Gau Seva</span>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-3">
            <Link href="/" className="transition hover:text-[#315d42]">Shree Shyam home</Link>
            <Link href="/goshala?demo=1" className="transition hover:text-[#315d42]">Goshala management demo</Link>
            <Link href="/hotel-demo" className="transition hover:text-[#315d42]">Hotel management demo</Link>
            <Link href="/resort-demo" className="transition hover:text-[#315d42]">Resort website demo</Link>
            <Link href="/travel-demo" className="transition hover:text-[#315d42]">Travel website demo</Link>
          </nav>
        </div>
      </footer>
    </main>
  )
}
