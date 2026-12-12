'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/client'
import { isAccountingAdmin } from '@/utils/accounting/access'

type ListingCategory = 'Phone' | 'Hoodie'

type PhoneListing = {
  id: string
  brand: string
  model: string
  storage_capacity: string | null
  condition: string | null
  price: number | string
  image_url: string | null
  created_at: string
}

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
  created_at: string
}

const phonePhotoBucket = 'approved-phone-photos'
const hoodiePhotoBucket = 'hoodie-product-photos'
const maxPhotoSize = 5 * 1024 * 1024
const designTypes = [
  'Text & Name Print',
  'Photo Print',
  'Couple Design',
  'Graphic Print',
  'Family Text Print',
  'Team & Brand Logo',
  'Other',
]
const hoodieSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function formatPrice(value: number | string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

function getPhotoPath(imageUrl: string | null, bucket: string) {
  if (!imageUrl) return null
  const marker = `/storage/v1/object/public/${bucket}/`
  const markerIndex = imageUrl.indexOf(marker)
  if (markerIndex < 0) return null

  try {
    return decodeURIComponent(imageUrl.slice(markerIndex + marker.length).split('?')[0])
  } catch (error) {
    if (error instanceof URIError) return null
    throw error
  }
}

function splitCommaSeparated(value: string) {
  return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))]
}

export default function ProductListings() {
  const router = useRouter()
  const [supabase] = useState(createClient)
  const [session, setSession] = useState<Session | null>(null)
  const [isCheckingAccess, setIsCheckingAccess] = useState(true)
  const [category, setCategory] = useState<ListingCategory>('Hoodie')
  const [phones, setPhones] = useState<PhoneListing[]>([])
  const [hoodies, setHoodies] = useState<HoodieListing[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [pageError, setPageError] = useState('')
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [storage, setStorage] = useState('')
  const [condition, setCondition] = useState('Brand New')
  const [phonePrice, setPhonePrice] = useState('')
  const [phoneNotes, setPhoneNotes] = useState('')

  const [hoodieName, setHoodieName] = useState('')
  const [designType, setDesignType] = useState(designTypes[0])
  const [hoodiePrice, setHoodiePrice] = useState('')
  const [colors, setColors] = useState('')
  const [sizes, setSizes] = useState<string[]>(['M', 'L', 'XL'])
  const [hoodieDescription, setHoodieDescription] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)

  const loadListings = useCallback(async () => {
    setIsLoading(true)
    setPageError('')

    try {
      const [phoneResult, hoodieResult] = await Promise.all([
        supabase
          .from('public_approved_phones')
          .select('id, brand, model, storage_capacity, condition, price, image_url, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('public_hoodie_listings')
          .select('id, design_number, name, design_type, price, colors, sizes, description, image_url, created_at')
          .order('created_at', { ascending: false }),
      ])

      if (phoneResult.error) throw new Error(`Unable to load phone listings: ${phoneResult.error.message}`)
      if (hoodieResult.error) throw new Error(`Unable to load hoodie listings: ${hoodieResult.error.message}`)

      setPhones((phoneResult.data ?? []) as PhoneListing[])
      setHoodies((hoodieResult.data ?? []) as HoodieListing[])
    } catch (error) {
      setPageError(getErrorMessage(error, 'Unable to load product listings.'))
    } finally {
      setIsLoading(false)
    }
  }, [supabase])

  useEffect(() => {
    let isActive = true

    async function checkAccess() {
      try {
        const { data, error } = await supabase.auth.getSession()
        if (!isActive) return
        if (error) throw new Error(`Unable to verify sign-in: ${error.message}`)
        if (!data.session) {
          router.replace('/login')
          return
        }

        setSession(data.session)
        setIsCheckingAccess(false)
        if (isAccountingAdmin(data.session.user)) await loadListings()
      } catch (error) {
        if (!isActive) return
        setPageError(getErrorMessage(error, 'Unable to verify admin access.'))
        setIsCheckingAccess(false)
      }
    }

    void checkAccess()
    return () => {
      isActive = false
    }
  }, [loadListings, router, supabase])

  async function addListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSaving(true)
    setFormError('')
    setFormSuccess('')

    if (category === 'Hoodie' && !photo) {
      setFormError('Choose a hoodie design photo to upload.')
      setIsSaving(false)
      return
    }

    if (
      photo &&
      (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) ||
        photo.size > maxPhotoSize)
    ) {
      setFormError('Choose a JPG, PNG, or WebP image no larger than 5 MB.')
      setIsSaving(false)
      return
    }

    let uploadedPhotoPath: string | null = null
    const bucket = category === 'Hoodie' ? hoodiePhotoBucket : phonePhotoBucket

    try {
      let publicPhotoUrl: string | null = null
      if (photo) {
        const extensionByType: Record<string, string> = {
          'image/jpeg': 'jpg',
          'image/png': 'png',
          'image/webp': 'webp',
        }
        const extension = extensionByType[photo.type]
        uploadedPhotoPath = category === 'Hoodie'
          ? `${crypto.randomUUID()}/${crypto.randomUUID()}.${extension}`
          : `${crypto.randomUUID()}.${extension}`
        const { error } = await supabase.storage
          .from(bucket)
          .upload(uploadedPhotoPath, photo, {
            contentType: photo.type,
            upsert: false,
          })
        if (error) throw new Error(`Unable to upload photo: ${error.message}`)

        publicPhotoUrl = supabase.storage.from(bucket).getPublicUrl(uploadedPhotoPath).data.publicUrl
      }

      if (category === 'Phone') {
        const { error } = await supabase.rpc('create_store_phone_listing', {
          p_brand: brand.trim(),
          p_model: model.trim(),
          p_storage_capacity: storage.trim(),
          p_condition: condition,
          p_price: Number(phonePrice),
          p_notes: phoneNotes.trim() || null,
          p_public_photo_url: publicPhotoUrl,
        })
        if (error) throw new Error(`Unable to add phone: ${error.message}`)
      } else {
        const { error } = await supabase.rpc('create_admin_hoodie_listing', {
          p_name: hoodieName.trim(),
          p_design_type: designType,
          p_price: Number(hoodiePrice),
          p_colors: splitCommaSeparated(colors),
          p_sizes: sizes,
          p_description: hoodieDescription.trim() || null,
          p_image_url: publicPhotoUrl,
        })
        if (error) throw new Error(`Unable to add hoodie: ${error.message}`)
      }

      setBrand('')
      setModel('')
      setStorage('')
      setCondition('Brand New')
      setPhonePrice('')
      setPhoneNotes('')
      setHoodieName('')
      setDesignType(designTypes[0])
      setHoodiePrice('')
      setColors('')
      setSizes(['M', 'L', 'XL'])
      setHoodieDescription('')
      setPhoto(null)
      formRef.current?.reset()
      setFormSuccess(
        category === 'Hoodie'
          ? 'Hoodie published. Its design number has been assigned automatically.'
          : 'Phone added to the live Buy Phones inventory.',
      )
      await loadListings()
    } catch (error) {
      let message = getErrorMessage(
        error,
        category === 'Hoodie' ? 'Unable to add hoodie.' : 'Unable to add phone.',
      )
      if (uploadedPhotoPath) {
        const { error: cleanupError } = await supabase.storage
          .from(bucket)
          .remove([uploadedPhotoPath])
        if (cleanupError) message += ` Photo cleanup also failed: ${cleanupError.message}`
      }
      setFormError(message)
    } finally {
      setIsSaving(false)
    }
  }

  async function deleteListing(listing: PhoneListing | HoodieListing) {
    const isHoodie = 'design_number' in listing
    const label = isHoodie
      ? `${listing.design_number} — ${listing.name}`
      : `${listing.brand} ${listing.model}`
    if (!window.confirm(`Permanently remove ${label} from the storefront?`)) return

    setDeletingId(listing.id)
    setPageError('')
    try {
      const result = isHoodie
        ? await supabase.rpc('delete_admin_hoodie_listing', { p_listing_id: listing.id })
        : await supabase.rpc('delete_approved_phone_listing', { phone_id: listing.id })

      if (result.error) throw new Error(`Unable to remove listing: ${result.error.message}`)

      if (isHoodie) {
        setHoodies((current) => current.filter((entry) => entry.id !== listing.id))
      } else {
        setPhones((current) => current.filter((entry) => entry.id !== listing.id))
      }

      const bucket = isHoodie ? hoodiePhotoBucket : phonePhotoBucket
      if (typeof result.data === 'string') {
        const photoPath = getPhotoPath(result.data, bucket)
        if (photoPath) {
          const { error } = await supabase.storage.from(bucket).remove([photoPath])
          if (error) {
            setPageError(`The listing was removed, but its photo could not be deleted: ${error.message}`)
          }
        }
      }
    } catch (error) {
      setPageError(getErrorMessage(error, 'Unable to remove this listing.'))
    } finally {
      setDeletingId(null)
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) {
      setPageError(`Unable to sign out: ${error.message}`)
      return
    }
    router.replace('/login')
  }

  if (isCheckingAccess) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p role="status" className="text-sm text-slate-600">Checking admin access...</p>
      </main>
    )
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <section className="w-full max-w-lg rounded-xl border border-red-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Sign-in check failed</h1>
          <p role="alert" className="mt-2 text-sm text-red-800">{pageError || 'Please sign in again.'}</p>
          <Link href="/login" className="mt-4 inline-flex rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
            Go to sign in
          </Link>
        </section>
      </main>
    )
  }

  if (!isAccountingAdmin(session.user)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <section className="w-full max-w-lg rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-900">Admin access required</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Only an authorized marketplace admin can manage product listings.</p>
          <button type="button" onClick={() => void signOut()} className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">
            Sign in with an admin account
          </button>
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-amber-700">Marketplace</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Product listings</h1>
            <p className="mt-2 text-sm text-slate-600">Publish phones and customized hoodies to their customer pages.</p>
          </div>
          <Link href="/admin/accounting" className="text-sm font-medium text-blue-700 hover:text-blue-900">
            &larr; Accounting home
          </Link>
        </header>

        {pageError && (
          <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <p>{pageError}</p>
            <button type="button" onClick={() => void loadListings()} className="font-semibold underline underline-offset-2">
              Reload listings
            </button>
          </div>
        )}

        <section className="mb-10 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">New listing</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Add a product to the storefront</h2>
            </div>
            <label className="w-full text-sm font-medium text-slate-700 sm:w-56">
              Category
              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value as ListingCategory)
                  setPhoto(null)
                  setFormError('')
                  setFormSuccess('')
                }}
                className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              >
                <option value="Hoodie">Customized Hoodie</option>
                <option value="Phone">Phone</option>
              </select>
            </label>
          </div>

          <form ref={formRef} className="space-y-5" onSubmit={addListing}>
            {category === 'Phone' ? (
              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-slate-800">Phone details</legend>
                <div>
                  <label htmlFor="listing-phone-brand" className="mb-1 block text-sm font-medium text-slate-700">Brand</label>
                  <input id="listing-phone-brand" required maxLength={80} value={brand} onChange={(event) => setBrand(event.target.value)} placeholder="e.g. Samsung" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="listing-phone-model" className="mb-1 block text-sm font-medium text-slate-700">Model</label>
                  <input id="listing-phone-model" required maxLength={120} value={model} onChange={(event) => setModel(event.target.value)} placeholder="e.g. Galaxy S24" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="listing-phone-storage" className="mb-1 block text-sm font-medium text-slate-700">Storage / RAM</label>
                  <input id="listing-phone-storage" required maxLength={80} value={storage} onChange={(event) => setStorage(event.target.value)} placeholder="e.g. 256 GB / 8 GB RAM" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="listing-phone-condition" className="mb-1 block text-sm font-medium text-slate-700">Condition</label>
                  <select id="listing-phone-condition" value={condition} onChange={(event) => setCondition(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100">
                    <option>Brand New</option>
                    <option>Like New</option>
                    <option>Excellent</option>
                    <option>Good</option>
                    <option>Fair</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="listing-phone-price" className="mb-1 block text-sm font-medium text-slate-700">Price (₹)</label>
                  <input id="listing-phone-price" required type="number" min="1" max="10000000" step="1" value={phonePrice} onChange={(event) => setPhonePrice(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="listing-phone-photo" className="mb-1 block text-sm font-medium text-slate-700">Phone photo (optional, max 5 MB)</label>
                  <input id="listing-phone-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="listing-phone-notes" className="mb-1 block text-sm font-medium text-slate-700">Notes (optional)</label>
                  <textarea id="listing-phone-notes" maxLength={1000} rows={3} value={phoneNotes} onChange={(event) => setPhoneNotes(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
              </fieldset>
            ) : (
              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-slate-800">Hoodie details</legend>
                <div>
                  <label htmlFor="listing-hoodie-name" className="mb-1 block text-sm font-medium text-slate-700">Design name</label>
                  <input id="listing-hoodie-name" required maxLength={120} value={hoodieName} onChange={(event) => setHoodieName(event.target.value)} placeholder="e.g. Minimal Name Hoodie" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="listing-hoodie-type" className="mb-1 block text-sm font-medium text-slate-700">Design type</label>
                  <select id="listing-hoodie-type" value={designType} onChange={(event) => setDesignType(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100">
                    {designTypes.map((type) => <option key={type}>{type}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="listing-hoodie-price" className="mb-1 block text-sm font-medium text-slate-700">Price (₹)</label>
                  <input id="listing-hoodie-price" required type="number" min="1" max="10000000" step="1" value={hoodiePrice} onChange={(event) => setHoodiePrice(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <div>
                  <label htmlFor="listing-hoodie-colors" className="mb-1 block text-sm font-medium text-slate-700">Available colors (comma separated)</label>
                  <input id="listing-hoodie-colors" maxLength={400} value={colors} onChange={(event) => setColors(event.target.value)} placeholder="Black, Navy, Grey" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
                <fieldset className="sm:col-span-2">
                  <legend className="mb-2 text-sm font-medium text-slate-700">Available sizes</legend>
                  <div className="flex flex-wrap gap-2">
                    {hoodieSizes.map((size) => (
                      <label key={size} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">
                        <input
                          type="checkbox"
                          checked={sizes.includes(size)}
                          onChange={(event) => setSizes((current) =>
                            event.target.checked
                              ? [...current, size]
                              : current.filter((value) => value !== size),
                          )}
                          className="accent-blue-700"
                        />
                        {size}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="listing-hoodie-photo" className="mb-1 block text-sm font-medium text-slate-700">Design photo (required, max 5 MB)</label>
                  <input id="listing-hoodie-photo" required type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setPhoto(event.target.files?.[0] ?? null)} className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="listing-hoodie-description" className="mb-1 block text-sm font-medium text-slate-700">Description (optional)</label>
                  <textarea id="listing-hoodie-description" maxLength={1000} rows={3} value={hoodieDescription} onChange={(event) => setHoodieDescription(event.target.value)} placeholder="Add print, fabric, or customization details." className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
                </div>
              </fieldset>
            )}

            {formError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{formError}</p>}
            {formSuccess && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{formSuccess}</p>}
            <button type="submit" disabled={isSaving} data-demo-mutation-action className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60">
              {isSaving ? 'Publishing...' : `Publish ${category.toLowerCase()} listing`}
            </button>
          </form>
        </section>

        <section className="space-y-10">
          {isLoading ? (
            <p role="status" className="py-10 text-center text-sm text-slate-600">Loading listings...</p>
          ) : (
            <>
              <ListingGroup
                title="Customized hoodies"
                count={hoodies.length}
                emptyMessage="No hoodie designs listed yet. Add one using the form above."
              >
                {hoodies.map((hoodie) => (
                  <article key={hoodie.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="relative h-48 bg-slate-100">
                      <Image src={hoodie.image_url} alt={hoodie.name} fill unoptimized sizes="(max-width: 640px) 100vw, 33vw" className="object-contain" />
                      <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-3 py-1 text-xs font-bold text-white">{hoodie.design_number}</span>
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-blue-700">{hoodie.design_type}</p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">{hoodie.name}</h3>
                      <p className="mt-2 text-sm text-slate-600">{formatPrice(hoodie.price)}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {[hoodie.colors.length ? `Colors: ${hoodie.colors.join(', ')}` : '', hoodie.sizes.length ? `Sizes: ${hoodie.sizes.join(', ')}` : '']
                          .filter(Boolean)
                          .join(' · ') || 'No color or size options'}
                      </p>
                      <button type="button" data-demo-mutation-action onClick={() => void deleteListing(hoodie)} disabled={deletingId !== null} className="mt-4 min-h-10 w-full rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60">
                        {deletingId === hoodie.id ? 'Removing...' : 'Delete listing'}
                      </button>
                    </div>
                  </article>
                ))}
              </ListingGroup>

              <ListingGroup
                title="Phones"
                count={phones.length}
                emptyMessage="No phone listings found. Add one using the category selector above."
              >
                {phones.map((phone) => (
                  <article key={phone.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="relative flex h-48 items-center justify-center bg-slate-100 text-5xl">
                      {phone.image_url
                        ? <Image src={phone.image_url} alt={`${phone.brand} ${phone.model}`} fill unoptimized sizes="(max-width: 640px) 100vw, 33vw" className="object-contain" />
                        : <span aria-label="No phone photo supplied">📱</span>}
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Published</p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">{phone.brand} {phone.model}</h3>
                      <p className="mt-1 text-sm text-slate-600">{[phone.storage_capacity, phone.condition].filter(Boolean).join(' · ') || 'Details not provided'}</p>
                      <p className="mt-2 text-sm font-semibold text-slate-900">{formatPrice(phone.price)}</p>
                      <button type="button" data-demo-mutation-action onClick={() => void deleteListing(phone)} disabled={deletingId !== null} className="mt-4 min-h-10 w-full rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-60">
                        {deletingId === phone.id ? 'Removing...' : 'Delete listing'}
                      </button>
                    </div>
                  </article>
                ))}
              </ListingGroup>
            </>
          )}
        </section>
      </div>
    </main>
  )
}

function ListingGroup({
  title,
  count,
  emptyMessage,
  children,
}: {
  title: string
  count: number
  emptyMessage: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-600">Published customer listings</p>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">{count} listed</span>
      </div>
      {count === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">{emptyMessage}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
      )}
    </div>
  )
}
