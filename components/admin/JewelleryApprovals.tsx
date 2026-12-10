'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { createClient } from '@/utils/supabase/client'
import { isAccountingAdmin } from '@/utils/accounting/access'

type Submission = {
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
  photo_paths: string[]
  status: string
  created_at: string
  photo_urls?: string[]
}

const photoBucket = 'artificial-jewellery-photos'
const approvedPhotoBucket = 'approved-artificial-jewellery-photos'
const jewelleryTypes = ['Necklace', 'Earrings', 'Bangles', 'Ring', 'Bridal Set', 'Anklet', 'Other']
const materials = ['Gold-Plated', 'Oxidized Silver', 'Kundan', 'Pearl', 'American Diamond', 'Other']
const listingTypes = ['New', 'Wholesale', 'Retail']
const maxPhotos = 5
const maxPhotoSize = 5 * 1024 * 1024

function formatPrice(value: number | string) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value))
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

export default function JewelleryApprovals() {
  const router = useRouter()
  const [supabase] = useState(createClient)
  const [isCheckingAccess, setIsCheckingAccess] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [pageError, setPageError] = useState('')
  const [actionError, setActionError] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const inventoryFormRef = useRef<HTMLFormElement>(null)
  const [inventoryTitle, setInventoryTitle] = useState('')
  const [inventoryType, setInventoryType] = useState(jewelleryTypes[0])
  const [inventoryMaterial, setInventoryMaterial] = useState(materials[0])
  const [inventoryColor, setInventoryColor] = useState('')
  const [inventoryOccasion, setInventoryOccasion] = useState('')
  const [inventoryPrice, setInventoryPrice] = useState('')
  const [inventoryQuantity, setInventoryQuantity] = useState('1')
  const [inventoryListingType, setInventoryListingType] = useState(listingTypes[0])
  const [inventoryDescription, setInventoryDescription] = useState('')
  const [inventorySellerName, setInventorySellerName] = useState('Shree Shyam')
  const [inventorySellerPhone, setInventorySellerPhone] = useState('9782147688')
  const [inventoryWhatsapp, setInventoryWhatsapp] = useState('919782147688')
  const [inventoryPhotos, setInventoryPhotos] = useState<File[]>([])
  const [isAddingInventory, setIsAddingInventory] = useState(false)
  const [inventoryError, setInventoryError] = useState('')
  const [inventorySuccess, setInventorySuccess] = useState('')

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true)
    setPageError('')
    try {
      const { data, error } = await supabase
        .from('artificial_jewellery_submissions')
        .select('*')
        .eq('status', 'Pending')
        .order('created_at', { ascending: true })
      if (error) throw new Error(`Unable to load pending submissions: ${error.message}`)

      const rows = (data ?? []) as Submission[]
      const submissionsWithPhotos = await Promise.all(rows.map(async (row) => {
        const signedPhotos = await Promise.all(row.photo_paths.map(async (path) => {
          const { data: signed, error: signedError } = await supabase.storage
            .from(photoBucket)
            .createSignedUrl(path, 600)
          if (signedError) throw new Error(`Unable to open a submitted photo: ${signedError.message}`)
          return signed.signedUrl
        }))
        return { ...row, photo_urls: signedPhotos }
      }))
      setSubmissions(submissionsWithPhotos)
    } catch (error) {
      setPageError(errorMessage(error, 'Unable to load pending submissions.'))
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
        const allowed = isAccountingAdmin(data.session.user)
        setIsAdmin(allowed)
        setIsCheckingAccess(false)
        if (allowed) await loadSubmissions()
      } catch (error) {
        if (isActive) {
          setPageError(errorMessage(error, 'Unable to verify admin access.'))
          setIsCheckingAccess(false)
        }
      }
    }
    void checkAccess()
    return () => { isActive = false }
  }, [loadSubmissions, router, supabase])

  async function addInventory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsAddingInventory(true)
    setInventoryError('')
    setInventorySuccess('')

    if (inventoryPhotos.length === 0 || inventoryPhotos.length > maxPhotos) {
      setInventoryError(`Choose between 1 and ${maxPhotos} product photos.`)
      setIsAddingInventory(false)
      return
    }

    const invalidPhoto = inventoryPhotos.find((photo) =>
      !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) ||
      photo.size > maxPhotoSize,
    )
    if (invalidPhoto) {
      setInventoryError('Each photo must be JPG, PNG, or WebP and no larger than 5 MB.')
      setIsAddingInventory(false)
      return
    }

    const phoneDigits = inventorySellerPhone.replace(/[^\d]/g, '')
    const whatsappDigits = inventoryWhatsapp.replace(/[^\d]/g, '')
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setInventoryError('Enter a valid seller phone number with 10 to 15 digits.')
      setIsAddingInventory(false)
      return
    }
    if (inventoryWhatsapp && (whatsappDigits.length < 10 || whatsappDigits.length > 15)) {
      setInventoryError('Enter a valid WhatsApp number with 10 to 15 digits, or leave it blank.')
      setIsAddingInventory(false)
      return
    }

    const listingId = crypto.randomUUID()
    const uploadedPaths: string[] = []

    try {
      const publicPhotoUrls: string[] = []
      for (const photo of inventoryPhotos) {
        const extensionByType: Record<string, string> = {
          'image/jpeg': 'jpg',
          'image/png': 'png',
          'image/webp': 'webp',
        }
        const path = `${listingId}/${crypto.randomUUID()}.${extensionByType[photo.type]}`
        const { error } = await supabase.storage
          .from(approvedPhotoBucket)
          .upload(path, photo, { contentType: photo.type, upsert: false })
        if (error) throw new Error(`Unable to upload photo: ${error.message}`)
        uploadedPaths.push(path)
        publicPhotoUrls.push(
          supabase.storage.from(approvedPhotoBucket).getPublicUrl(path).data.publicUrl,
        )
      }

      const { error } = await supabase.rpc('create_admin_artificial_jewellery_listing', {
        p_title: inventoryTitle.trim(),
        p_jewellery_type: inventoryType,
        p_material: inventoryMaterial,
        p_finish_color: inventoryColor.trim() || null,
        p_occasion: inventoryOccasion.trim() || null,
        p_price: Number(inventoryPrice),
        p_quantity: Number(inventoryQuantity),
        p_listing_type: inventoryListingType,
        p_description: inventoryDescription.trim() || null,
        p_seller_name: inventorySellerName.trim(),
        p_seller_phone: inventorySellerPhone.trim(),
        p_whatsapp_number: inventoryWhatsapp.trim() || null,
        p_public_photo_urls: publicPhotoUrls,
      })
      if (error) throw new Error(`Unable to publish jewellery: ${error.message}`)

      setInventoryTitle('')
      setInventoryType(jewelleryTypes[0])
      setInventoryMaterial(materials[0])
      setInventoryColor('')
      setInventoryOccasion('')
      setInventoryPrice('')
      setInventoryQuantity('1')
      setInventoryListingType(listingTypes[0])
      setInventoryDescription('')
      setInventorySellerName('Shree Shyam')
      setInventorySellerPhone('9782147688')
      setInventoryWhatsapp('919782147688')
      setInventoryPhotos([])
      inventoryFormRef.current?.reset()
      setInventorySuccess('Jewellery added to the live public catalogue.')
    } catch (error) {
      let message = errorMessage(error, 'Unable to add jewellery. Please try again.')
      if (uploadedPaths.length) {
        const { error: cleanupError } = await supabase.storage
          .from(approvedPhotoBucket)
          .remove(uploadedPaths)
        if (cleanupError) message += ` Photo cleanup also failed: ${cleanupError.message}`
      }
      setInventoryError(message)
    } finally {
      setIsAddingInventory(false)
    }
  }

  async function approveSubmission(submission: Submission) {
    setBusyId(submission.id)
    setActionError('')
    const publishedPaths: string[] = []

    try {
      const publicPhotoUrls: string[] = []
      for (const photoPath of submission.photo_paths) {
        const { data: photoFile, error: downloadError } = await supabase.storage
          .from(photoBucket)
          .download(photoPath)
        if (downloadError) throw new Error(`Unable to read a submitted photo: ${downloadError.message}`)

        const extension = photoPath.split('.').pop()?.toLowerCase() ?? ''
        if (!['jpg', 'png', 'webp'].includes(extension)) {
          throw new Error('A submitted photo has an unsupported file extension.')
        }
        const approvedPath = `${submission.id}/${crypto.randomUUID()}.${extension}`
        const { error: uploadError } = await supabase.storage
          .from(approvedPhotoBucket)
          .upload(approvedPath, photoFile, { contentType: photoFile.type, upsert: false })
        if (uploadError) throw new Error(`Unable to publish a submitted photo: ${uploadError.message}`)
        publishedPaths.push(approvedPath)
        publicPhotoUrls.push(
          supabase.storage.from(approvedPhotoBucket).getPublicUrl(approvedPath).data.publicUrl,
        )
      }

      const { error } = await supabase.rpc('approve_artificial_jewellery_submission', {
        p_submission_id: submission.id,
        p_public_photo_urls: publicPhotoUrls,
      })
      if (error) throw new Error(`Unable to approve ${submission.title}: ${error.message}`)
      setSubmissions((current) => current.filter((entry) => entry.id !== submission.id))
    } catch (error) {
      let message = errorMessage(error, 'Unable to approve this jewellery listing.')
      if (publishedPaths.length) {
        const { error: cleanupError } = await supabase.storage
          .from(approvedPhotoBucket)
          .remove(publishedPaths)
        if (cleanupError) message += ` Photo cleanup also failed: ${cleanupError.message}`
      }
      setActionError(message)
    } finally {
      setBusyId(null)
    }
  }

  async function rejectSubmission(submission: Submission) {
    setBusyId(submission.id)
    setActionError('')
    try {
      const { error } = await supabase.rpc('reject_artificial_jewellery_submission', {
        p_submission_id: submission.id,
      })
      if (error) throw new Error(`Unable to reject ${submission.title}: ${error.message}`)
      setSubmissions((current) => current.filter((entry) => entry.id !== submission.id))
    } catch (error) {
      setActionError(errorMessage(error, 'Unable to reject this submission.'))
    } finally {
      setBusyId(null)
    }
  }

  if (isCheckingAccess) {
    return <p className="p-8 text-center text-sm text-gray-600">Checking admin access...</p>
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-amber-600">Admin</p>
          <h1 className="mt-1 text-3xl font-extrabold text-gray-900">Jewellery inventory &amp; approvals</h1>
        </div>
        <Link href="/artificial-jewellery" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          View public catalogue
        </Link>
      </div>

      {!isAdmin && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">You are not authorized to review jewellery submissions.</p>}
      {pageError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{pageError}</p>}
      {actionError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}
      {isAdmin && (
        <section className="mb-10 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Store inventory</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Add jewellery to the public catalogue</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Items added here are published immediately for customers to browse.
            </p>
          </div>

          <form ref={inventoryFormRef} className="space-y-5" onSubmit={addInventory}>
            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-sm font-semibold text-slate-800">Product details</legend>
              <div className="sm:col-span-2">
                <label htmlFor="inventory-title" className="mb-1 block text-sm font-medium text-slate-700">Jewellery title / name</label>
                <input id="inventory-title" required maxLength={120} value={inventoryTitle} onChange={(event) => setInventoryTitle(event.target.value)} placeholder="e.g. Kundan bridal necklace set" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="inventory-type" className="mb-1 block text-sm font-medium text-slate-700">Category / type</label>
                <select id="inventory-type" value={inventoryType} onChange={(event) => setInventoryType(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900">{jewelleryTypes.map((option) => <option key={option}>{option}</option>)}</select>
              </div>
              <div>
                <label htmlFor="inventory-material" className="mb-1 block text-sm font-medium text-slate-700">Material / finish</label>
                <select id="inventory-material" value={inventoryMaterial} onChange={(event) => setInventoryMaterial(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900">{materials.map((option) => <option key={option}>{option}</option>)}</select>
              </div>
              <div>
                <label htmlFor="inventory-color" className="mb-1 block text-sm font-medium text-slate-700">Color (optional)</label>
                <input id="inventory-color" maxLength={60} value={inventoryColor} onChange={(event) => setInventoryColor(event.target.value)} placeholder="e.g. Antique gold" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="inventory-occasion" className="mb-1 block text-sm font-medium text-slate-700">Occasion (optional)</label>
                <input id="inventory-occasion" maxLength={80} value={inventoryOccasion} onChange={(event) => setInventoryOccasion(event.target.value)} placeholder="e.g. Wedding, festive, everyday" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="inventory-price" className="mb-1 block text-sm font-medium text-slate-700">Price (₹)</label>
                <input id="inventory-price" required type="number" min="1" max="10000000" step="1" value={inventoryPrice} onChange={(event) => setInventoryPrice(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="inventory-quantity" className="mb-1 block text-sm font-medium text-slate-700">Stock / quantity</label>
                <input id="inventory-quantity" required type="number" min="1" max="100000" step="1" value={inventoryQuantity} onChange={(event) => setInventoryQuantity(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="inventory-listing-type" className="mb-1 block text-sm font-medium text-slate-700">Listing type</label>
                <select id="inventory-listing-type" value={inventoryListingType} onChange={(event) => setInventoryListingType(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900">{listingTypes.map((option) => <option key={option}>{option}</option>)}</select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="inventory-description" className="mb-1 block text-sm font-medium text-slate-700">Description (optional)</label>
                <textarea id="inventory-description" rows={3} maxLength={1000} value={inventoryDescription} onChange={(event) => setInventoryDescription(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="inventory-photos" className="mb-1 block text-sm font-medium text-slate-700">Product photos (1–{maxPhotos}, JPG/PNG/WebP, max 5 MB each)</label>
                <input id="inventory-photos" required type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => setInventoryPhotos(Array.from(event.target.files ?? []))} className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
                <p className="mt-1 text-xs text-slate-500">{inventoryPhotos.length} of {maxPhotos} photos selected</p>
              </div>
            </fieldset>

            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-sm font-semibold text-slate-800">Store contact details</legend>
              <div>
                <label htmlFor="inventory-seller-name" className="mb-1 block text-sm font-medium text-slate-700">Seller / store name</label>
                <input id="inventory-seller-name" required maxLength={120} value={inventorySellerName} onChange={(event) => setInventorySellerName(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="inventory-seller-phone" className="mb-1 block text-sm font-medium text-slate-700">Contact phone</label>
                <input id="inventory-seller-phone" required type="tel" maxLength={20} value={inventorySellerPhone} onChange={(event) => setInventorySellerPhone(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="inventory-whatsapp" className="mb-1 block text-sm font-medium text-slate-700">WhatsApp number (optional; uses contact phone if blank)</label>
                <input id="inventory-whatsapp" type="tel" maxLength={20} value={inventoryWhatsapp} onChange={(event) => setInventoryWhatsapp(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
            </fieldset>

            {inventoryError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{inventoryError}</p>}
            {inventorySuccess && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{inventorySuccess}</p>}
            <button type="submit" disabled={isAddingInventory} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60">
              {isAddingInventory ? 'Adding jewellery...' : 'Add to live inventory'}
            </button>
          </form>
        </section>
      )}
      {isLoading && <p className="py-10 text-center text-sm text-gray-500">Loading pending submissions...</p>}
      {isAdmin && !isLoading && !pageError && submissions.length === 0 && (
        <p className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center text-sm text-gray-500">There are no pending jewellery submissions.</p>
      )}
      {isAdmin && submissions.length > 0 && (
        <div className="space-y-5">
          {submissions.map((submission) => (
            <article key={submission.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
                <div className="grid grid-cols-2 gap-2">
                  {submission.photo_urls?.map((url, index) => (
                    <div key={url} className="relative aspect-square overflow-hidden rounded-xl bg-amber-50">
                      <Image src={url} alt={`${submission.title} photo ${index + 1}`} fill unoptimized className="object-contain" />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-600">{submission.jewellery_type} · {submission.material}</p>
                  <h2 className="mt-1 text-xl font-bold text-gray-900">{submission.title}</h2>
                  <p className="mt-2 text-lg font-extrabold text-gray-900">{formatPrice(submission.price)}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <div><dt className="font-semibold text-gray-800">Quantity</dt><dd>{submission.quantity}</dd></div>
                    <div><dt className="font-semibold text-gray-800">Listing type</dt><dd>{submission.listing_type}</dd></div>
                    <div><dt className="font-semibold text-gray-800">Seller</dt><dd>{submission.seller_name}</dd></div>
                    <div><dt className="font-semibold text-gray-800">Phone</dt><dd>{submission.seller_phone}</dd></div>
                    {submission.whatsapp_number && <div><dt className="font-semibold text-gray-800">WhatsApp</dt><dd>{submission.whatsapp_number}</dd></div>}
                    {submission.finish_color && <div><dt className="font-semibold text-gray-800">Color</dt><dd>{submission.finish_color}</dd></div>}
                    {submission.occasion && <div><dt className="font-semibold text-gray-800">Occasion</dt><dd>{submission.occasion}</dd></div>}
                  </dl>
                  {submission.description && <p className="mt-3 whitespace-pre-wrap text-sm text-gray-600">{submission.description}</p>}
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button type="button" disabled={busyId === submission.id} onClick={() => void approveSubmission(submission)} className="rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60">
                      {busyId === submission.id ? 'Processing...' : 'Approve & publish'}
                    </button>
                    <button type="button" disabled={busyId === submission.id} onClick={() => void rejectSubmission(submission)} className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
