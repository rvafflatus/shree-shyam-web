'use client'

import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

type JewelleryListing = {
  id: string
  title: string
  jewellery_type: string
  material: string
  finish_color: string | null
  occasion: string | null
  price: number | string
  quantity: number
  listing_type: string
  description: string | null
  seller_name: string
  seller_phone: string
  whatsapp_number: string | null
  photo_urls: string[]
  created_at: string
}

const jewelleryTypes = ['Necklace', 'Earrings', 'Bangles', 'Ring', 'Bridal Set', 'Anklet', 'Other']
const materials = ['Gold-Plated', 'Oxidized Silver', 'Kundan', 'Pearl', 'American Diamond', 'Other']
const listingTypes = ['New', 'Wholesale', 'Retail']
function formatPrice(value: number | string) {
  const amount = Number(value)
  return Number.isFinite(amount)
    ? new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(amount)
    : String(value)
}

function normalizePhone(value: string) {
  return value.replace(/[^\d]/g, '')
}

export default function ArtificialJewelleryMarketplace() {
  const [supabase] = useState(createClient)
  const [listings, setListings] = useState<JewelleryListing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [materialFilter, setMaterialFilter] = useState('all')
  const [listingFilter, setListingFilter] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    let isActive = true

    async function loadListings() {
      setIsLoading(true)
      setLoadError('')

      try {
        const { data, error } = await supabase
          .from('public_approved_artificial_jewellery')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) throw new Error(`Unable to load approved jewellery: ${error.message}`)
        if (isActive) setListings((data ?? []) as JewelleryListing[])
      } catch (error) {
        if (isActive) {
          setLoadError(getErrorMessage(error, 'Unable to load jewellery. Please try again.'))
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    void loadListings()
    return () => {
      isActive = false
    }
  }, [supabase])

  const visibleListings = useMemo(() => {
    const query = search.trim().toLowerCase()
    const minimum = minPrice ? Number(minPrice) : null
    const maximum = maxPrice ? Number(maxPrice) : null

    return listings.filter((listing) => {
      const listingPrice = Number(listing.price)
      if (typeFilter !== 'all' && listing.jewellery_type !== typeFilter) return false
      if (materialFilter !== 'all' && listing.material !== materialFilter) return false
      if (listingFilter !== 'all' && listing.listing_type !== listingFilter) return false
      if (minimum !== null && listingPrice < minimum) return false
      if (maximum !== null && listingPrice > maximum) return false
      return !query || [
        listing.title,
        listing.jewellery_type,
        listing.material,
        listing.finish_color,
        listing.occasion,
        listing.description,
        listing.seller_name,
      ].some((value) => value?.toLowerCase().includes(query))
    })
  }, [listings, listingFilter, materialFilter, maxPrice, minPrice, search, typeFilter])

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-amber-600">Artificial jewellery</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Find your next favourite piece
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
            Browse approved pieces and contact sellers directly about your favourites.
          </p>
        </div>
      </header>

        <section aria-label="Browse artificial jewellery">
          <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <label className="sr-only" htmlFor="jewellery-search">Search jewellery</label>
            <input id="jewellery-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search jewellery..." className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 sm:col-span-2 lg:col-span-2" />
            <label className="sr-only" htmlFor="jewellery-type-filter">Filter by jewellery type</label>
            <select id="jewellery-type-filter" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className="rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900">
              <option value="all">All types</option>
              {jewelleryTypes.map((option) => <option key={option}>{option}</option>)}
            </select>
            <label className="sr-only" htmlFor="jewellery-material-filter">Filter by material</label>
            <select id="jewellery-material-filter" value={materialFilter} onChange={(event) => setMaterialFilter(event.target.value)} className="rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900">
              <option value="all">All materials</option>
              {materials.map((option) => <option key={option}>{option}</option>)}
            </select>
            <label className="sr-only" htmlFor="jewellery-listing-filter">Filter by listing type</label>
            <select id="jewellery-listing-filter" value={listingFilter} onChange={(event) => setListingFilter(event.target.value)} className="rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900">
              <option value="all">All listing types</option>
              {listingTypes.map((option) => <option key={option}>{option}</option>)}
            </select>
            <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
              <label className="sr-only" htmlFor="jewellery-min-price">Minimum price</label>
              <input id="jewellery-min-price" type="number" min="0" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} placeholder="Min price ₹" className="min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900" />
              <label className="sr-only" htmlFor="jewellery-max-price">Maximum price</label>
              <input id="jewellery-max-price" type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} placeholder="Max price ₹" className="min-w-0 flex-1 rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm text-gray-900" />
            </div>
          </div>

          {loadError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{loadError}</p>}
          {isLoading && <p className="py-12 text-center text-sm text-gray-500">Loading approved jewellery...</p>}
          {!isLoading && !loadError && visibleListings.length === 0 && (
            <p className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center text-sm text-gray-500">
              {listings.length ? 'No jewellery matches those filters.' : 'No approved jewellery is listed right now. Please check back soon.'}
            </p>
          )}
          {!isLoading && !loadError && visibleListings.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleListings.map((listing) => {
                const contactNumber = normalizePhone(listing.whatsapp_number || listing.seller_phone)
                const whatsapp = contactNumber.length === 10 ? `91${contactNumber}` : contactNumber
                const enquiry = `Hello ${listing.seller_name}, I am interested in ${listing.title} listed at ${formatPrice(listing.price)}.`
                const imageUrl = listing.photo_urls?.[0]
                return (
                  <article key={listing.id} className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                    <div className="relative flex h-56 items-center justify-center bg-amber-50">
                      {imageUrl?.startsWith('https://') ? (
                        <Image src={imageUrl} alt={listing.title} width={480} height={360} unoptimized className="h-full w-full object-contain" />
                      ) : <span aria-hidden="true" className="text-6xl">💎</span>}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-600">{listing.jewellery_type}</p>
                      <h2 className="mt-1 text-lg font-bold text-gray-900">{listing.title}</h2>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                        <span className="rounded-full bg-gray-100 px-2.5 py-1">{listing.material}</span>
                        {listing.finish_color && <span className="rounded-full bg-gray-100 px-2.5 py-1">{listing.finish_color}</span>}
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">{listing.listing_type}</span>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1">Qty: {listing.quantity}</span>
                      </div>
                      {listing.occasion && <p className="mt-3 text-sm text-gray-600">Occasion: {listing.occasion}</p>}
                      {listing.description && <p className="mt-2 line-clamp-3 text-sm text-gray-600">{listing.description}</p>}
                      <p className="mt-4 text-xl font-extrabold text-gray-900">{formatPrice(listing.price)}</p>
                      <p className="mt-1 text-xs text-gray-500">Seller: {listing.seller_name}</p>
                      <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(enquiry)}`} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700">
                        Enquire on WhatsApp
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
    </div>
  )
}
