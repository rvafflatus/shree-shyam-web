import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Customized Hoodies | ShreeShyams.in',
  description: 'Browse sample customized hoodie designs and enquire for your own design.',
}

const hoodies = [
  {
    name: 'Minimal Name Hoodie',
    type: 'Text & Name Print',
    price: '₹799',
    colors: ['bg-black', 'bg-slate-700', 'bg-blue-900'],
    print: 'YOUR NAME',
  },
  {
    name: 'Photo Memory Hoodie',
    type: 'Photo Print',
    price: '₹899',
    colors: ['bg-white', 'bg-rose-100', 'bg-stone-800'],
    print: 'YOUR PHOTO',
  },
  {
    name: 'Couple Special Hoodie',
    type: 'Couple Design',
    price: '₹999',
    colors: ['bg-pink-200', 'bg-blue-200', 'bg-black'],
    print: 'COUPLE',
  },
  {
    name: 'Gaming Team Hoodie',
    type: 'Graphic Print',
    price: '₹849',
    colors: ['bg-purple-950', 'bg-indigo-950', 'bg-black'],
    print: 'GAMER',
  },
  {
    name: 'Family Name Hoodie',
    type: 'Family Text Print',
    price: '₹899',
    colors: ['bg-emerald-700', 'bg-stone-800', 'bg-blue-950'],
    print: 'FAMILY',
  },
  {
    name: 'Company Logo Hoodie',
    type: 'Team & Brand Logo',
    price: '₹949',
    colors: ['bg-slate-800', 'bg-gray-800', 'bg-black'],
    print: 'YOUR LOGO',
  },
]

export default function CustomizedHoodiesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <Link
              href="/customized-products"
              className="text-sm font-semibold text-blue-200 transition hover:text-white"
            >
              ← Back to customized products
            </Link>
            <p className="mt-8 text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
              Customize your style
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
              Customized Hoodie Samples
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg">
              Choose a sample style and send us your name, photo, logo, or team
              design. Sizes, colors, print placement, and final pricing can be
              confirmed on WhatsApp.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
                Sample designs
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Find a style you like
              </h2>
            </div>
            <p className="text-sm text-gray-500">Starting prices • Made to order</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hoodies.map((hoodie) => {
              const enquiry = encodeURIComponent(
                `Hi, I am interested in the "${hoodie.name}" customized hoodie. Please share details.`,
              )

              return (
                <article
                  key={hoodie.name}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
                >
                  <div className="relative flex h-72 items-center justify-center overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                    <div className="absolute left-5 top-5 flex gap-1.5">
                      {hoodie.colors.map((color) => (
                        <span
                          key={color}
                          className={`h-4 w-4 rounded-full border-2 border-white shadow ${color}`}
                        />
                      ))}
                    </div>
                    <div className="relative mt-6 h-52 w-44">
                      <div className="absolute left-1/2 top-0 h-16 w-20 -translate-x-1/2 rounded-t-[45%] border-[10px] border-gray-800 bg-gray-900" />
                      <div className="absolute left-1/2 top-10 h-40 w-36 -translate-x-1/2 rounded-t-[40px] rounded-b-3xl bg-gray-900 shadow-xl">
                        <div className="absolute left-1/2 top-14 -translate-x-1/2 whitespace-nowrap text-xs font-black tracking-wider text-white">
                          {hoodie.print}
                        </div>
                        <div className="absolute bottom-5 left-1/2 h-1 w-16 -translate-x-1/2 rounded-full bg-white/30" />
                      </div>
                      <div className="absolute bottom-4 left-1/2 h-8 w-28 -translate-x-1/2 rounded-b-3xl bg-gray-950" />
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                      {hoodie.type}
                    </p>
                    <h3 className="mt-2 text-lg font-bold text-gray-900">
                      {hoodie.name}
                    </h3>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-xl font-black text-gray-900">
                        <span className="text-xs font-semibold text-gray-500">from </span>
                        {hoodie.price}
                      </p>
                      <a
                        href={`https://wa.me/919782147688?text=${enquiry}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-400"
                      >
                        Enquire
                      </a>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center">
            <h2 className="text-lg font-bold text-gray-900">
              Want a completely custom hoodie?
            </h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Send us your artwork or describe your idea for a made-to-order design.
            </p>
            <a
              href="https://wa.me/919782147688?text=Hi%2C%20I%20want%20to%20create%20a%20customized%20hoodie."
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900"
            >
              Share your design
            </a>
          </div>
        </section>
      </main>
      <footer className="border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-500">
        <p className="font-semibold text-gray-800">ShreeShyams.in — Customized Hoodies</p>
        <p className="mt-1">Sample designs for made-to-order personalization.</p>
      </footer>
    </div>
  )
}
