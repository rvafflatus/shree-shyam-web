'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import Navbar from '@/components/Navbar'

type HoodieListing = {
  id: string
  design_number: string
  name: string
  design_type: string
  price: number | string
  colors: string[]
  sizes: string[]
  description: string | null
  image_url: string
}

const whatsappNumber = '919782147688'

function formatPrice(value: number | string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

export default function CustomizedHoodieMarketplace() {
  const [supabase] = useState(createClient)
  const [hoodies, setHoodies] = useState<HoodieListing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let isActive = true

    async function loadHoodies() {
      setIsLoading(true)
      setLoadError('')
      try {
        const { data, error } = await supabase
          .from('public_hoodie_listings')
          .select('id, design_number, name, design_type, price, colors, sizes, description, image_url')
          .order('created_at', { ascending: false })

        if (!isActive) return
        if (error) {
          setLoadError(`Unable to load hoodie designs: ${error.message}`)
          return
        }
        setHoodies((data ?? []) as HoodieListing[])
      } catch (error) {
        if (isActive) {
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load hoodie designs.',
          )
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    void loadHoodies()
    return () => {
      isActive = false
    }
  }, [supabase])

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <header className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/customized-products" className="text-sm font-semibold text-blue-800 transition hover:text-blue-950">
            ← Back to customized products
          </Link>
        </div>
      </header>
      <main className="flex-grow">
        <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900 text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">
              Customize your style
            </p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
              Customized Hoodie Designs
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-blue-100 sm:text-lg">
              Browse our available designs and message us with the design number.
              Share your preferred size, color, or personalization on WhatsApp.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
                Available designs
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Choose your hoodie
              </h2>
            </div>
            <p className="text-sm text-gray-500">Prices and options are shown on each design.</p>
          </div>

          {isLoading ? (
            <p role="status" className="rounded-2xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-600">
              Loading hoodie designs...
            </p>
          ) : loadError ? (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-800">
              {loadError}
            </div>
          ) : hoodies.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center sm:p-12">
              <span aria-hidden="true" className="text-5xl">👕</span>
              <h3 className="mt-4 text-xl font-bold text-gray-900">Designs are coming soon</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-600">
                We’re adding our hoodie designs. Contact us if you already have a
                design or custom idea in mind.
              </p>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi, I would like to enquire about customized hoodies.')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-amber-400"
              >
                Enquire on WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {hoodies.map((hoodie) => {
                const message = encodeURIComponent(
                  `Hi, I am interested in hoodie design ${hoodie.design_number} - ${hoodie.name}. Please share details.`,
                )

                return (
                  <article key={hoodie.id} className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                    <div className="relative aspect-[4/3] bg-gray-100">
                      <Image
                        src={hoodie.image_url}
                        alt={`${hoodie.design_number} ${hoodie.name}`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain"
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-slate-950/85 px-3 py-1.5 text-xs font-bold tracking-wide text-white">
                        {hoodie.design_number}
                      </span>
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-600">{hoodie.design_type}</p>
                      <h3 className="mt-2 text-lg font-bold text-gray-900">{hoodie.name}</h3>
                      {hoodie.description && (
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">{hoodie.description}</p>
                      )}
                      {(hoodie.colors.length > 0 || hoodie.sizes.length > 0) && (
                        <p className="mt-3 text-xs leading-5 text-gray-500">
                          {[
                            hoodie.colors.length > 0 ? `Colors: ${hoodie.colors.join(', ')}` : '',
                            hoodie.sizes.length > 0 ? `Sizes: ${hoodie.sizes.join(', ')}` : '',
                          ].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <div className="mt-5 flex items-center justify-between gap-3">
                        <p className="text-xl font-black text-gray-900">{formatPrice(hoodie.price)}</p>
                        <a
                          href={`https://wa.me/${whatsappNumber}?text=${message}`}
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
          )}

          <div className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-6 text-center">
            <h2 className="text-lg font-bold text-gray-900">Want a completely custom hoodie?</h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Send us your artwork or describe your idea for a made-to-order design.
            </p>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hi, I want to create a customized hoodie.')}`}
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
