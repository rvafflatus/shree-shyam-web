import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Customized Products | ShreeShyams.in',
  description: 'Explore personalized gift and print ideas, and enquire about a custom order.',
}

const ideas = [
  {
    icon: '🖼️',
    title: 'Photo frames & keepsakes',
    description: 'Turn a favourite photo or memory into a thoughtful gift.',
  },
  {
    icon: '🎨',
    title: 'Custom posters',
    description: 'Add your own photo, text, or design to a poster.',
  },
  {
    icon: '🎁',
    title: 'Personalized gifts',
    description: 'Share the occasion and recipient to explore a personal gift idea.',
  },
  {
    icon: '👕',
    title: 'Customized hoodies',
    description: 'Explore hoodie designs that can be personalized with names, photos, or logos.',
    href: '/customized-products/hoodies',
  },
]

export default function CustomizedProductsPage() {
  const enquiry = encodeURIComponent(
    'Hi, I would like to enquire about a customized product.',
  )

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <section className="bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-800 text-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
              Made personal
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
              Customized products for your special moments
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg">
              Have an idea for a personal gift or print? Tell us what you have
              in mind and we’ll help you explore the available options.
            </p>
            <a
              href={`https://wa.me/919782147688?text=${enquiry}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Enquire on WhatsApp <span aria-hidden="true" className="ml-2">→</span>
            </a>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Start with an idea
            </h2>
            <p className="mt-3 leading-7 text-gray-600">
              Here are a few ways to make a gift or print your own. Ask us about
              your idea, available materials, pricing, and delivery before
              placing an order.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ideas.map((idea) => (
              <article
                key={idea.title}
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-3xl"
                >
                  {idea.icon}
                </span>
                <h3 className="mt-5 text-lg font-bold text-gray-900">
                  {idea.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {idea.description}
                </p>
                {idea.href && (
                  <Link
                    href={idea.href}
                    className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-900"
                  >
                    View hoodie samples
                  </Link>
                )}
              </article>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Have something else in mind?
              </h2>
              <p className="mt-1 text-sm leading-6 text-gray-600">
                Send your idea and any design or photo details to get started.
              </p>
            </div>
            <a
              href={`https://wa.me/919782147688?text=${enquiry}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-800 sm:mt-0"
            >
              Share your idea
            </a>
          </div>
        </section>
      </main>
      <footer className="border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-500">
        <p className="font-semibold text-gray-800">ShreeShyams.in — Customized Products</p>
        <p className="mt-1">Personalized ideas, made with care.</p>
      </footer>
    </div>
  )
}
