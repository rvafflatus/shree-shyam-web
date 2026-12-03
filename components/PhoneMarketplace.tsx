'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { isAccountingAdmin } from '@/utils/accounting/access'
import { createClient } from '@/utils/supabase/client'

type PhoneRecord = Record<string, unknown>
type PhoneTab = 'buy' | 'sell' | 'add'

const storageBucket = 'old-phone-photos'
const approvedPhotoBucket = 'approved-phone-photos'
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
  const addPhoneFormRef = useRef<HTMLFormElement>(null)
  const [activeTab, setActiveTab] = useState<PhoneTab>('buy')
  const [phones, setPhones] = useState<PhoneRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [isPhoneAdmin, setIsPhoneAdmin] = useState(false)
  const [phoneAdminError, setPhoneAdminError] = useState('')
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

  const [newBrand, setNewBrand] = useState('')
  const [newModel, setNewModel] = useState('')
  const [newStorage, setNewStorage] = useState('')
  const [newCondition, setNewCondition] = useState('Brand New')
  const [newPrice, setNewPrice] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const [newPhoto, setNewPhoto] = useState<File | null>(null)
  const [isAddingPhone, setIsAddingPhone] = useState(false)
  const [addPhoneError, setAddPhoneError] = useState('')
  const [addPhoneSuccess, setAddPhoneSuccess] = useState('')

  useEffect(() => {
    let isActive = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isActive) setIsPhoneAdmin(isAccountingAdmin(session?.user))
    })

    void supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!isActive) return
        if (error) {
          setPhoneAdminError(`Unable to verify admin access: ${error.message}`)
          return
        }
        setIsPhoneAdmin(isAccountingAdmin(data.session?.user))
      })
      .catch((error: unknown) => {
        if (isActive) {
          setPhoneAdminError(
            error instanceof Error ? error.message : 'Unable to verify admin access.',
          )
        }
      })

    return () => {
      isActive = false
      subscription.unsubscribe()
    }
  }, [supabase])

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

  async function handleAddNewPhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsAddingPhone(true)
    setAddPhoneError('')
    setAddPhoneSuccess('')

    if (
      newPhoto &&
      (!['image/jpeg', 'image/png', 'image/webp'].includes(newPhoto.type) ||
        newPhoto.size > maxPhotoSize)
    ) {
      setAddPhoneError('Choose a JPG, PNG, or WebP image no larger than 5 MB.')
      setIsAddingPhone(false)
      return
    }

    let uploadedPhotoPath: string | null = null

    try {
      let publicPhotoUrl: string | null = null
      if (newPhoto) {
        const extensionByType: Record<string, string> = {
          'image/jpeg': 'jpg',
          'image/png': 'png',
          'image/webp': 'webp',
        }
        const extension = extensionByType[newPhoto.type]
        uploadedPhotoPath = `${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from(approvedPhotoBucket)
          .upload(uploadedPhotoPath, newPhoto, {
            contentType: newPhoto.type,
            upsert: false,
          })

        if (uploadError) {
          setAddPhoneError(`Unable to upload photo: ${uploadError.message}`)
          return
        }

        publicPhotoUrl = supabase.storage
          .from(approvedPhotoBucket)
          .getPublicUrl(uploadedPhotoPath).data.publicUrl
      }

      const { data, error } = await supabase.rpc('create_store_phone_listing', {
        p_brand: newBrand.trim(),
        p_model: newModel.trim(),
        p_storage_capacity: newStorage.trim(),
        p_condition: newCondition,
        p_price: Number(newPrice),
        p_notes: newNotes.trim() || null,
        p_public_photo_url: publicPhotoUrl,
      })

      if (error) {
        if (uploadedPhotoPath) {
          const { error: cleanupError } = await supabase.storage
            .from(approvedPhotoBucket)
            .remove([uploadedPhotoPath])
          setAddPhoneError(
            cleanupError
              ? `Unable to add phone: ${error.message}. Photo cleanup also failed: ${cleanupError.message}`
              : `Unable to add phone: ${error.message}`,
          )
        } else {
          setAddPhoneError(`Unable to add phone: ${error.message}`)
        }
        return
      }

      setPhones((current) => [
        {
          id: data,
          brand: newBrand.trim(),
          model: newModel.trim(),
          storage_capacity: newStorage.trim(),
          condition: newCondition,
          price: Number(newPrice),
          image_url: publicPhotoUrl,
          notes: newNotes.trim(),
          listing_source: 'Store / New',
        },
        ...current,
      ])
      setSearch('')
      setBrandFilter('all')
      setNewBrand('')
      setNewModel('')
      setNewStorage('')
      setNewCondition('Brand New')
      setNewPrice('')
      setNewNotes('')
      setNewPhoto(null)
      addPhoneFormRef.current?.reset()
      setAddPhoneSuccess('Phone added to the live Buy Phones inventory.')
    } catch (error) {
      setAddPhoneError(
        error instanceof Error ? error.message : 'Unable to add phone. Please try again.',
      )
    } finally {
      setIsAddingPhone(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wider text-amber-600">Phone marketplace</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          Phones, bought and sold with confidence
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600 sm:text-base">
          Explore approved phones, sell a pre-owned phone, or add new store inventory.
        </p>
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
        <button
          id="add-phone-tab"
          type="button"
          role="tab"
          aria-selected={activeTab === 'add'}
          aria-controls="add-phone-panel"
          onClick={() => setActiveTab('add')}
          className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold transition sm:px-4 ${
            activeTab === 'add'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-gray-500 hover:text-gray-800'
          }`}
        >
          Add New Phone
        </button>
      </div>

      {activeTab === 'buy' ? (
        <section id="buy-phones-panel" role="tabpanel" aria-labelledby="buy-phones-tab">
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
                    className="flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="relative flex h-48 items-center justify-center bg-gray-100 text-5xl" aria-label={`${title} image`}>
                      {imageUrl && imageIsSafe ? (
                        <Image src={imageUrl} alt={title} width={480} height={320} unoptimized className="h-full w-full object-contain" />
                      ) : (
                        <span aria-hidden="true">📱</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-600">{phoneBrand}</p>
                      <h2 className="mt-1 text-lg font-bold text-gray-900">{title}</h2>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">
                        {capacity && <span className="rounded-full bg-gray-100 px-2.5 py-1">{capacity}</span>}
                        {phoneCondition && <span className="rounded-full bg-gray-100 px-2.5 py-1">{phoneCondition}</span>}
                        {listingSource === 'Store / New' && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-blue-700">{listingSource}</span>}
                      </div>
                      {notes && <p className="mt-3 text-sm text-gray-600">{notes}</p>}
                      {price && <p className="mt-4 text-xl font-extrabold text-gray-900">{formatPrice(price)}</p>}
                      <a
                        href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(enquiry)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                      >
                        Enquire on WhatsApp
                      </a>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      ) : activeTab === 'sell' ? (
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
      ) : (
        <section id="add-phone-panel" role="tabpanel" aria-labelledby="add-phone-tab">
          <div className="max-w-3xl rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-gray-900">Add new store inventory</h2>
            <p className="mt-1 text-sm text-gray-600">
              New phones are added directly to the live Buy Phones inventory.
            </p>

            {!isPhoneAdmin ? (
              <div className="mt-6 space-y-3">
                {phoneAdminError && (
                  <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                    {phoneAdminError}
                  </p>
                )}
                <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                  Sign in with a phone marketplace admin account to add store inventory.
                  <a href="/login" className="ml-1 font-semibold underline">Sign in</a>
                </p>
              </div>
            ) : (
              <form
                ref={addPhoneFormRef}
                className="mt-6 space-y-5"
                onSubmit={handleAddNewPhone}
              >
                <fieldset className="grid gap-4 sm:grid-cols-2">
                  <legend className="mb-3 text-sm font-semibold text-gray-800">Phone details</legend>
                  <div>
                    <label htmlFor="store-phone-brand" className="mb-1 block text-sm font-medium text-gray-700">Brand</label>
                    <input id="store-phone-brand" required maxLength={80} value={newBrand} onChange={(event) => setNewBrand(event.target.value)} placeholder="e.g. Samsung" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label htmlFor="store-phone-model" className="mb-1 block text-sm font-medium text-gray-700">Model</label>
                    <input id="store-phone-model" required maxLength={120} value={newModel} onChange={(event) => setNewModel(event.target.value)} placeholder="e.g. Galaxy S24" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label htmlFor="store-phone-storage" className="mb-1 block text-sm font-medium text-gray-700">Storage / RAM</label>
                    <input id="store-phone-storage" required maxLength={80} value={newStorage} onChange={(event) => setNewStorage(event.target.value)} placeholder="e.g. 256 GB / 8 GB RAM" className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div>
                    <label htmlFor="store-phone-condition" className="mb-1 block text-sm font-medium text-gray-700">Condition</label>
                    <select id="store-phone-condition" value={newCondition} onChange={(event) => setNewCondition(event.target.value)} className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100">
                      <option>Brand New</option>
                      <option>Like New</option>
                      <option>Excellent</option>
                      <option>Good</option>
                      <option>Fair</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="store-phone-price" className="mb-1 block text-sm font-medium text-gray-700">Price (₹)</label>
                    <input id="store-phone-price" required type="number" min="1" max="10000000" step="1" value={newPrice} onChange={(event) => setNewPrice(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="store-phone-notes" className="mb-1 block text-sm font-medium text-gray-700">Notes (optional)</label>
                    <textarea id="store-phone-notes" maxLength={1000} rows={3} value={newNotes} onChange={(event) => setNewNotes(event.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="store-phone-photo" className="mb-1 block text-sm font-medium text-gray-700">Phone photo (optional, max 5 MB)</label>
                    <input id="store-phone-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setNewPhoto(event.target.files?.[0] ?? null)} className="block w-full text-sm text-gray-700 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
                  </div>
                </fieldset>

                {addPhoneError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{addPhoneError}</p>}
                {addPhoneSuccess && (
                  <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                    <p>{addPhoneSuccess}</p>
                    <button type="button" onClick={() => setActiveTab('buy')} className="mt-2 font-semibold underline">
                      View in Buy Phones
                    </button>
                  </div>
                )}

                <button type="submit" disabled={isAddingPhone} className="w-full rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto">
                  {isAddingPhone ? 'Adding phone...' : 'Add to live inventory'}
                </button>
              </form>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
