'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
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
const photoBucket = 'artificial-jewellery-photos'
const maxPhotoSize = 5 * 1024 * 1024
const maxPhotos = 5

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

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function ArtificialJewelleryMarketplace() {
  const [supabase] = useState(createClient)
  const formRef = useRef<HTMLFormElement>(null)
  const [listings, setListings] = useState<JewelleryListing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState<'browse' | 'submit'>('browse')
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [materialFilter, setMaterialFilter] = useState('all')
  const [listingFilter, setListingFilter] = useState('all')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')

  const [title, setTitle] = useState('')
  const [jewelleryType, setJewelleryType] = useState(jewelleryTypes[0])
  const [material, setMaterial] = useState(materials[0])
  const [finishColor, setFinishColor] = useState('')
  const [occasion, setOccasion] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [listingType, setListingType] = useState(listingTypes[0])
  const [description, setDescription] = useState('')
  const [sellerName, setSellerName] = useState('')
  const [sellerPhone, setSellerPhone] = useState('')
  const [whatsappNumber, setWhatsappNumber] = useState('')
  const [photos, setPhotos] = useState<File[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitError('')
    setSuccessMessage('')

    if (photos.length === 0 || photos.length > maxPhotos) {
      setSubmitError(`Choose between 1 and ${maxPhotos} product photos.`)
      setIsSubmitting(false)
      return
    }
    const invalidPhoto = photos.find((photo) =>
      !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) || photo.size > maxPhotoSize,
    )
    if (invalidPhoto) {
      setSubmitError('Each photo must be JPG, PNG, or WebP and no larger than 5 MB.')
      setIsSubmitting(false)
      return
    }
    if (normalizePhone(sellerPhone).length < 10 || normalizePhone(sellerPhone).length > 15) {
      setSubmitError('Enter a valid seller phone number with 10 to 15 digits.')
      setIsSubmitting(false)
      return
    }
    if (whatsappNumber && (normalizePhone(whatsappNumber).length < 10 || normalizePhone(whatsappNumber).length > 15)) {
      setSubmitError('Enter a valid WhatsApp number with 10 to 15 digits, or leave it blank.')
      setIsSubmitting(false)
      return
    }

    const submissionId = crypto.randomUUID()
    const uploadedPaths: string[] = []

    try {
      for (const photo of photos) {
        const extensionByType: Record<string, string> = {
          'image/jpeg': 'jpg',
          'image/png': 'png',
          'image/webp': 'webp',
        }
        const path = `${submissionId}/${crypto.randomUUID()}.${extensionByType[photo.type]}`
        const { error } = await supabase.storage
          .from(photoBucket)
          .upload(path, photo, { contentType: photo.type, upsert: false })
        if (error) throw new Error(`Unable to upload photo: ${error.message}`)
        uploadedPaths.push(path)
      }

      const { error } = await supabase.from('artificial_jewellery_submissions').insert({
        title: title.trim(),
        jewellery_type: jewelleryType,
        material,
        finish_color: finishColor.trim() || null,
        occasion: occasion.trim() || null,
        price: Number(price),
        quantity: Number(quantity),
        listing_type: listingType,
        description: description.trim() || null,
        seller_name: sellerName.trim(),
        seller_phone: sellerPhone.trim(),
        whatsapp_number: whatsappNumber.trim() || null,
        photo_paths: uploadedPaths,
        status: 'Pending',
      })
      if (error) throw new Error(`Unable to submit jewellery: ${error.message}`)

      setTitle('')
      setJewelleryType(jewelleryTypes[0])
      setMaterial(materials[0])
      setFinishColor('')
      setOccasion('')
      setPrice('')
      setQuantity('1')
      setListingType(listingTypes[0])
      setDescription('')
      setSellerName('')
      setSellerPhone('')
      setWhatsappNumber('')
      setPhotos([])
      formRef.current?.reset()
      setSuccessMessage('Your jewellery listing was submitted for review. Status: Pending.')
    } catch (error) {
      let message = getErrorMessage(error, 'Unable to submit jewellery. Please try again.')
      if (uploadedPaths.length) {
        const { error: cleanupError } = await supabase.storage.from(photoBucket).remove(uploadedPaths)
        message += cleanupError
          ? ` Photo cleanup also failed: ${cleanupError.message}`
          : ' Uploaded photos were removed.'
      }
      setSubmitError(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-amber-600">Artificial jewellery</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Find your next favourite piece
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
            Browse approved pieces from local sellers, or list your jewellery for review.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('submit')}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
        >
          Add / List Jewellery
        </button>
      </header>

      <div role="tablist" aria-label="Artificial jewellery marketplace" className="mb-6 flex border-b border-gray-200">
        <button
          id="browse-jewellery-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'browse'}
          aria-controls="browse-jewellery-panel"
          onClick={() => setActiveTab('browse')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${activeTab === 'browse' ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Browse Jewellery
        </button>
        <button
          id="list-jewellery-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'submit'}
          aria-controls="list-jewellery-panel"
          onClick={() => setActiveTab('submit')}
          className={`border-b-2 px-4 py-3 text-sm font-semibold transition ${activeTab === 'submit' ? 'border-blue-700 text-blue-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          List Jewellery
        </button>
      </div>

      {activeTab === 'browse' ? (
        <section id="browse-jewellery-panel" role="tabpanel" aria-labelledby="browse-jewellery-tab">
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
      ) : (
        <section id="list-jewellery-panel" role="tabpanel" aria-labelledby="list-jewellery-tab">
          <div className="max-w-4xl rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-gray-900">List your artificial jewellery</h2>
            <p className="mt-1 text-sm text-gray-600">Submissions are reviewed before appearing in the public catalogue.</p>
            <form ref={formRef} className="mt-6 space-y-6" onSubmit={handleSubmit}>
              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-gray-800">Product details</legend>
                <div className="sm:col-span-2">
                  <label htmlFor="jewellery-title" className="mb-1 block text-sm font-medium text-gray-700">Jewellery title / name</label>
                  <input id="jewellery-title" required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Kundan bridal necklace set" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="jewellery-type" className="mb-1 block text-sm font-medium text-gray-700">Category / type</label>
                  <select id="jewellery-type" value={jewelleryType} onChange={(event) => setJewelleryType(event.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900">{jewelleryTypes.map((option) => <option key={option}>{option}</option>)}</select>
                </div>
                <div>
                  <label htmlFor="jewellery-material" className="mb-1 block text-sm font-medium text-gray-700">Material / finish</label>
                  <select id="jewellery-material" value={material} onChange={(event) => setMaterial(event.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900">{materials.map((option) => <option key={option}>{option}</option>)}</select>
                </div>
                <div>
                  <label htmlFor="jewellery-color" className="mb-1 block text-sm font-medium text-gray-700">Color (optional)</label>
                  <input id="jewellery-color" maxLength={60} value={finishColor} onChange={(event) => setFinishColor(event.target.value)} placeholder="e.g. Antique gold" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="jewellery-occasion" className="mb-1 block text-sm font-medium text-gray-700">Occasion (optional)</label>
                  <input id="jewellery-occasion" maxLength={80} value={occasion} onChange={(event) => setOccasion(event.target.value)} placeholder="e.g. Wedding, festive, everyday" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="jewellery-price" className="mb-1 block text-sm font-medium text-gray-700">Price (₹)</label>
                  <input id="jewellery-price" required type="number" min="1" max="10000000" step="1" value={price} onChange={(event) => setPrice(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="jewellery-quantity" className="mb-1 block text-sm font-medium text-gray-700">Stock / quantity</label>
                  <input id="jewellery-quantity" required type="number" min="1" max="100000" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="jewellery-listing-type" className="mb-1 block text-sm font-medium text-gray-700">Listing type</label>
                  <select id="jewellery-listing-type" value={listingType} onChange={(event) => setListingType(event.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900">{listingTypes.map((option) => <option key={option}>{option}</option>)}</select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="jewellery-description" className="mb-1 block text-sm font-medium text-gray-700">Description (optional)</label>
                  <textarea id="jewellery-description" rows={4} maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="jewellery-photos" className="mb-1 block text-sm font-medium text-gray-700">Product photos (1–{maxPhotos}, JPG/PNG/WebP, max 5 MB each)</label>
                  <input id="jewellery-photos" required type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setPhotos(Array.from(event.target.files ?? []))} className="block w-full text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
                  <p className="mt-1 text-xs text-gray-500">{photos.length} of {maxPhotos} photos selected</p>
                </div>
              </fieldset>

              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-gray-800">Seller contact</legend>
                <div>
                  <label htmlFor="jewellery-seller-name" className="mb-1 block text-sm font-medium text-gray-700">Seller name</label>
                  <input id="jewellery-seller-name" required maxLength={120} autoComplete="name" value={sellerName} onChange={(event) => setSellerName(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="jewellery-seller-phone" className="mb-1 block text-sm font-medium text-gray-700">Seller phone</label>
                  <input id="jewellery-seller-phone" required type="tel" maxLength={20} autoComplete="tel" value={sellerPhone} onChange={(event) => setSellerPhone(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="jewellery-whatsapp" className="mb-1 block text-sm font-medium text-gray-700">WhatsApp number (optional; uses seller phone if blank)</label>
                  <input id="jewellery-whatsapp" type="tel" maxLength={20} value={whatsappNumber} onChange={(event) => setWhatsappNumber(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
              </fieldset>

              {submitError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{submitError}</p>}
              {successMessage && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{successMessage}</p>}
              <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                {isSubmitting ? 'Uploading & submitting...' : 'Submit jewellery for review'}
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  )
}
