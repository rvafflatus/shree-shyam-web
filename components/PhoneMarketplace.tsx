'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { createClient } from '@/utils/supabase/client'

type PhoneRecord = Record<string, unknown>
type PhoneTab = 'buy' | 'sell'

const storageBucket = 'old-phone-photos'
const maxPhotoSize = 5 * 1024 * 1024
const whatsappNumber = '919782147688'

function getText(record: PhoneRecord, keys: string[]) {
  for (const key of keys) {
    const value = record[key]
    if (typeof value === 'string' || typeof value === 'number') {
      const text = String(value).trim()
      if (text) return text
    }
  }
  return ''
}

function getPhoneBrand(phone: PhoneRecord) {
  return getText(phone, ['brand', 'phone_brand', 'make']) || 'Other'
}

function formatPrice(value: string) {
  const amount = Number(value)
  return value && Number.isFinite(amount)
    ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
    : value
}

export default function PhoneMarketplace() {
  const [supabase] = useState(createClient)
  const sellFormRef = useRef<HTMLFormElement>(null)
  const [activeTab, setActiveTab] = useState<PhoneTab>('buy')
  const [phones, setPhones] = useState<PhoneRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [brandFilter, setBrandFilter] = useState('all')

  const [sellerName, setSellerName] = useState('')
  const [sellerPhone, setSellerPhone] = useState('')
  const [sellerCity, setSellerCity] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [storage, setStorage] = useState('')
  const [condition, setCondition] = useState('Good')
  const [expectedPrice, setExpectedPrice] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let isActive = true

    async function loadPhones() {
      setIsLoading(true)
      setLoadError('')

      try {
        const { data, error } = await supabase
          .from('public_approved_phones')
          .select('*')

        if (!isActive) return
        if (error) {
          setLoadError(`Unable to load approved phones: ${error.message}`)
          return
        }

        setPhones((data ?? []) as PhoneRecord[])
      } catch (error) {
        if (isActive) {
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load phones. Please try again.',
          )
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    void loadPhones()
    return () => {
      isActive = false
    }
  }, [supabase])

  const brands = useMemo(
    () => [...new Set(phones.map(getPhoneBrand))].sort((a, b) => a.localeCompare(b)),
    [phones],
  )

  const visiblePhones = useMemo(() => {
    const query = search.trim().toLowerCase()
    return phones.filter((phone) => {
      if (brandFilter !== 'all' && getPhoneBrand(phone) !== brandFilter) return false
      return !query || Object.values(phone).some((value) =>
        (typeof value === 'string' || typeof value === 'number') &&
        String(value).toLowerCase().includes(query),
      )
    })
  }, [brandFilter, phones, search])

  async function handleSellPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitError('')
    setSuccessMessage('')

    if (
      photo &&
      (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) ||
        photo.size > maxPhotoSize)
    ) {
      setSubmitError('Choose a JPG, PNG, or WebP image no larger than 5 MB.')
      setIsSubmitting(false)
      return
    }

    let uploadedPhotoPath: string | null = null

    try {
      if (photo) {
        const extension = photo.name.split('.').pop()?.toLowerCase() || 'jpg'
        uploadedPhotoPath = `${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from(storageBucket)
          .upload(uploadedPhotoPath, photo, {
            contentType: photo.type,
            upsert: false,
          })

        if (uploadError) {
          setSubmitError(`Unable to upload photo: ${uploadError.message}`)
          return
        }
      }

      const { error } = await supabase.from('old_phones').insert({
        seller_name: sellerName.trim(),
        seller_phone: sellerPhone.trim(),
        seller_city: sellerCity.trim() || null,
        brand: brand.trim(),
        model: model.trim(),
        storage_capacity: storage.trim() || null,
        condition,
        expected_price: Number(expectedPrice),
        photo_path: uploadedPhotoPath,
        status: 'Pending',
      })

      if (error) {
        setSubmitError(
          uploadedPhotoPath
            ? `Unable to submit phone: ${error.message}. The photo upload succeeded and may need cleanup.`
            : `Unable to submit phone: ${error.message}`,
        )
        return
      }

      setSellerName('')
      setSellerPhone('')
      setSellerCity('')
      setBrand('')
      setModel('')
      setStorage('')
      setCondition('Good')
      setExpectedPrice('')
      setPhoto(null)
      sellFormRef.current?.reset()
      setSuccessMessage('Your phone details were submitted for review. Status: Pending.')
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to submit your phone. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
        <div aria-hidden="true" className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5" />
        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-amber-300 sm:text-sm">
            Shree Shyam <span className="px-1 text-white/50">•</span> Tonk, Rajasthan
          </p>
          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">
            Find your next phone with confidence
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base sm:leading-7">
            Explore phones listed by our team and local sellers, or let us know
            if you have a phone to sell. Contact us directly for friendly local support.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold sm:text-sm">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2">Carefully reviewed listings</span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2">Direct WhatsApp enquiries</span>
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-2">Local customer support</span>
          </div>
        </div>
      </header>

      <div role="tablist" aria-label="Phone marketplace" className="mb-6 flex overflow-x-auto border-b border-gray-200">
        <button
          id="buy-phones-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'buy'}
          aria-controls="buy-phones-panel"
          onClick={() => setActiveTab('buy')}
          className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold transition sm:px-4 ${
            activeTab === 'buy'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Buy Phones
        </button>
        <button
          id="sell-phone-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'sell'}
          aria-controls="sell-phone-panel"
          onClick={() => setActiveTab('sell')}
          className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold transition sm:px-4 ${
            activeTab === 'sell'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Sell Old Phone
        </button>
      </div>

      {activeTab === 'buy' ? (
        <section id="buy-phones-panel" role="tabpanel" aria-labelledby="buy-phones-tab">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-950">
            <p>Looking for a particular model? We’re happy to help you find it.</p>
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hello, I am looking for a phone. Could you help me?')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-blue-800 underline decoration-blue-300 underline-offset-4 hover:text-blue-950"
            >
              Ask Shree Shyam
            </a>
          </div>
          <div className="mb-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
            <label className="sr-only" htmlFor="phone-search">Search phones</label>
            <input
              id="phone-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search brand, model, storage..."
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
            <label className="sr-only" htmlFor="phone-brand">Filter by brand</label>
            <select
              id="phone-brand"
              value={brandFilter}
              onChange={(event) => setBrandFilter(event.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 shadow-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All brands</option>
              {brands.map((phoneBrand) => (
                <option key={phoneBrand} value={phoneBrand}>{phoneBrand}</option>
              ))}
            </select>
          </div>

          {loadError && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {loadError}
            </p>
          )}
          {isLoading && <p className="py-12 text-center text-sm text-gray-500">Loading approved phones...</p>}
          {!isLoading && !loadError && visiblePhones.length === 0 && (
            <p className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center text-sm text-gray-500">
              {phones.length ? 'No phones match your search.' : 'No approved phones are listed right now. Please check back soon.'}
            </p>
          )}

          {!isLoading && !loadError && visiblePhones.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visiblePhones.map((phone, index) => {
                const phoneBrand = getPhoneBrand(phone)
                const modelName = getText(phone, ['model', 'model_name', 'name', 'title', 'phone_name'])
                const title = [phoneBrand !== 'Other' ? phoneBrand : '', modelName]
                  .filter(Boolean)
                  .join(' ') || 'Phone'
                const price = getText(phone, ['price', 'selling_price', 'expected_price', 'amount'])
                const capacity = getText(phone, ['storage_capacity', 'storage', 'ram_storage'])
                const phoneCondition = getText(phone, ['condition', 'phone_condition'])
                const imageUrl = getText(phone, ['image_url', 'photo_url', 'image', 'photo'])
                const listingSource = getText(phone, ['listing_source'])
                const notes = getText(phone, ['notes'])
                const enquiry = `Hello, I am interested in ${title}${capacity ? ` (${capacity})` : ''}${price ? ` listed at ${formatPrice(price)}` : ''}.`
                const imageIsSafe = imageUrl.startsWith('/') || imageUrl.startsWith('https://')

                return (
                  <article
                    key={String(phone.id ?? phone.phone_id ?? `${title}-${index}`)}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl"
                  >
                    <div className="relative flex h-52 items-center justify-center bg-gradient-to-br from-slate-100 to-blue-50 text-5xl" aria-label={`${title} image`}>
                      {imageUrl && imageIsSafe ? (
                        <Image src={imageUrl} alt={title} width={480} height={320} unoptimized className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-105" />
                      ) : (
                        <span aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm">📱</span>
                      )}
                      {listingSource === 'Store / New' && (
                        <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-slate-950">
                          Shree Shyam stock
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-700">{phoneBrand}</p>
                      <h2 className="mt-1 text-lg font-bold text-slate-950">{title}</h2>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                        {capacity && <span className="rounded-full bg-slate-100 px-2.5 py-1">{capacity}</span>}
                        {phoneCondition && <span className="rounded-full bg-slate-100 px-2.5 py-1">{phoneCondition}</span>}
                      </div>
                      {notes && <p className="mt-3 text-sm text-gray-600">{notes}</p>}
                      {price && <p className="mt-4 text-2xl font-black tracking-tight text-slate-950">{formatPrice(price)}</p>}
                      <a
                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(enquiry)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                      >
                        Enquire on WhatsApp <span aria-hidden="true" className="ml-2">↗</span>
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      ) : (
        <section id="sell-phone-panel" role="tabpanel" aria-labelledby="sell-phone-tab">
          <div className="max-w-3xl rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-gray-900">Tell us about your phone</h2>
            <p className="mt-1 text-sm text-gray-600">Your listing will be reviewed before it appears in Buy Phones.</p>

            <form ref={sellFormRef} className="mt-6 space-y-5" onSubmit={handleSellPhone}>
              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-gray-800">Seller details</legend>
                <div>
                  <label htmlFor="seller-name" className="mb-1 block text-sm font-medium text-gray-700">Your name</label>
                  <input id="seller-name" required maxLength={120} autoComplete="name" value={sellerName} onChange={(event) => setSellerName(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="seller-phone" className="mb-1 block text-sm font-medium text-gray-700">Mobile number</label>
                  <input id="seller-phone" required type="tel" maxLength={20} autoComplete="tel" value={sellerPhone} onChange={(event) => setSellerPhone(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="seller-city" className="mb-1 block text-sm font-medium text-gray-700">City (optional)</label>
                  <input id="seller-city" maxLength={120} autoComplete="address-level2" value={sellerCity} onChange={(event) => setSellerCity(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
              </fieldset>

              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-gray-800">Phone details</legend>
                <div>
                  <label htmlFor="phone-brand-input" className="mb-1 block text-sm font-medium text-gray-700">Brand</label>
                  <input id="phone-brand-input" required maxLength={80} value={brand} onChange={(event) => setBrand(event.target.value)} placeholder="e.g. Samsung" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="phone-model-input" className="mb-1 block text-sm font-medium text-gray-700">Model</label>
                  <input id="phone-model-input" required maxLength={120} value={model} onChange={(event) => setModel(event.target.value)} placeholder="e.g. Galaxy S22" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="phone-storage" className="mb-1 block text-sm font-medium text-gray-700">Storage (optional)</label>
                  <input id="phone-storage" maxLength={40} value={storage} onChange={(event) => setStorage(event.target.value)} placeholder="e.g. 128 GB" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="phone-condition" className="mb-1 block text-sm font-medium text-gray-700">Condition</label>
                  <select id="phone-condition" value={condition} onChange={(event) => setCondition(event.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100">
                    <option>Like New</option>
                    <option>Excellent</option>
                    <option>Good</option>
                    <option>Fair</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="expected-price" className="mb-1 block text-sm font-medium text-gray-700">Expected price (₹)</label>
                  <input id="expected-price" required type="number" min="1" max="10000000" step="1" value={expectedPrice} onChange={(event) => setExpectedPrice(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="phone-photo" className="mb-1 block text-sm font-medium text-gray-700">Phone photo (optional, max 5 MB)</label>
                  <input id="phone-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} className="block w-full text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
                </div>
              </fieldset>

              {submitError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{submitError}</p>}
              {successMessage && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{successMessage}</p>}

              <button type="submit" disabled={isSubmitting} className="w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                {isSubmitting ? 'Submitting...' : 'Submit phone for review'}
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  )
}
