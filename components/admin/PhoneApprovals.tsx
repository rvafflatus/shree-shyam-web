'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/client'
import { isAccountingAdmin } from '@/utils/accounting/access'

type Submission = {
  id: string
  seller_name: string
  seller_phone: string
  seller_city: string | null
  brand: string
  model: string
  storage_capacity: string | null
  condition: string
  expected_price: number | string
  photo_path: string | null
  status: string
  created_at: string
  photo_url?: string
}

type ApprovedPhone = {
  id: string
  brand: string
  model: string
  storage_capacity: string | null
  condition: string | null
  price: number | string
  image_url: string | null
  created_at: string
}

const photoBucket = 'old-phone-photos'
const approvedPhotoBucket = 'approved-phone-photos'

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

function getApprovedPhotoPath(imageUrl: string | null) {
  if (!imageUrl) return null

  const marker = '/storage/v1/object/public/approved-phone-photos/'
  const markerIndex = imageUrl.indexOf(marker)
  if (markerIndex < 0) return null

  const encodedPath = imageUrl.slice(markerIndex + marker.length).split('?')[0]
  try {
    return decodeURIComponent(encodedPath)
  } catch (error) {
    if (error instanceof URIError) return null
    throw error
  }
}

export default function PhoneApprovals() {
  const router = useRouter()
  const [supabase] = useState(createClient)
  const [session, setSession] = useState<Session | null>(null)
  const [isCheckingAccess, setIsCheckingAccess] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [approvedPhones, setApprovedPhones] = useState<ApprovedPhone[]>([])
  const [isLoadingApproved, setIsLoadingApproved] = useState(false)
  const [approvedLoadError, setApprovedLoadError] = useState('')
  const [pageError, setPageError] = useState('')
  const [actionError, setActionError] = useState('')
  const [approvingId, setApprovingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletingApprovedId, setDeletingApprovedId] = useState<string | null>(null)
  const storePhoneFormRef = useRef<HTMLFormElement>(null)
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

  const loadSubmissions = useCallback(async () => {
    setIsLoading(true)
    setPageError('')

    try {
      const { data, error } = await supabase
        .from('old_phones')
        .select('id, seller_name, seller_phone, seller_city, brand, model, storage_capacity, condition, expected_price, photo_path, status, created_at')
        .eq('status', 'Pending')
        .order('created_at', { ascending: true })

      if (error) {
        setPageError(`Unable to load pending phone submissions: ${error.message}`)
        return
      }

      const rows = (data ?? []) as Submission[]
      const signedResults = await Promise.all(
        rows.map(async (row) => {
          if (!row.photo_path) return row
          const { data: signedPhoto, error: signedPhotoError } = await supabase.storage
            .from(photoBucket)
            .createSignedUrl(row.photo_path, 600)

          if (signedPhotoError) {
            setPageError(`Unable to open a submitted phone photo: ${signedPhotoError.message}`)
            return row
          }

          return { ...row, photo_url: signedPhoto.signedUrl }
        }),
      )

      setSubmissions(signedResults)
    } catch (error) {
      setPageError(
        error instanceof Error
          ? error.message
          : 'Unable to load pending phone submissions. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [supabase])

  const loadApprovedPhones = useCallback(async () => {
    setIsLoadingApproved(true)
    setApprovedLoadError('')

    try {
      const { data, error } = await supabase
        .from('public_approved_phones')
        .select('id, brand, model, storage_capacity, condition, price, image_url, created_at')
        .order('created_at', { ascending: false })

      if (error) {
        setApprovedLoadError(`Unable to load approved phones: ${error.message}`)
        return
      }

      setApprovedPhones((data ?? []) as ApprovedPhone[])
    } catch (error) {
      setApprovedLoadError(
        error instanceof Error ? error.message : 'Unable to load approved phones.',
      )
    } finally {
      setIsLoadingApproved(false)
    }
  }, [supabase])

  useEffect(() => {
    let isActive = true

    async function checkAccess() {
      try {
        const { data, error } = await supabase.auth.getSession()
        if (!isActive) return
        if (error) {
          setPageError(`Unable to verify your sign-in: ${error.message}`)
          setIsCheckingAccess(false)
          return
        }

        const currentSession = data.session
        if (!currentSession) {
          router.replace('/login')
          return
        }

        setSession(currentSession)
        setIsCheckingAccess(false)
        if (isAccountingAdmin(currentSession.user)) {
          await Promise.all([loadSubmissions(), loadApprovedPhones()])
        }
      } catch (error) {
        if (!isActive) return
        setPageError(
          error instanceof Error ? error.message : 'Unable to verify your sign-in.',
        )
        setIsCheckingAccess(false)
      }
    }

    void checkAccess()
    return () => {
      isActive = false
    }
  }, [loadApprovedPhones, loadSubmissions, router, supabase])

  async function addStorePhone(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsAddingPhone(true)
    setAddPhoneError('')
    setAddPhoneSuccess('')

    if (
      newPhoto &&
      (!['image/jpeg', 'image/png', 'image/webp'].includes(newPhoto.type) ||
        newPhoto.size > 5 * 1024 * 1024)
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

      const { error } = await supabase.rpc('create_store_phone_listing', {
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

      setNewBrand('')
      setNewModel('')
      setNewStorage('')
      setNewCondition('Brand New')
      setNewPrice('')
      setNewNotes('')
      setNewPhoto(null)
      storePhoneFormRef.current?.reset()
      setAddPhoneSuccess('Phone added to the live Buy Phones inventory.')
      await loadApprovedPhones()
    } catch (error) {
      setAddPhoneError(
        error instanceof Error ? error.message : 'Unable to add phone. Please try again.',
      )
    } finally {
      setIsAddingPhone(false)
    }
  }

  async function approveSubmission(submission: Submission) {
    setApprovingId(submission.id)
    setActionError('')

    let approvedPhotoPath: string | null = null

    try {
      let publicPhotoUrl: string | null = null

      if (submission.photo_path) {
        const { data: photoFile, error: downloadError } = await supabase.storage
          .from(photoBucket)
          .download(submission.photo_path)

        if (downloadError) {
          setActionError(`Unable to read the submitted photo: ${downloadError.message}`)
          return
        }

        const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp']
        const fileExtension = submission.photo_path.split('.').pop()?.toLowerCase() ?? ''
        const extension = allowedExtensions.includes(fileExtension) ? fileExtension : 'jpg'
        const contentType = photoFile.type || `image/${extension === 'jpg' ? 'jpeg' : extension}`
        approvedPhotoPath = `${submission.id}/${crypto.randomUUID()}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from(approvedPhotoBucket)
          .upload(approvedPhotoPath, photoFile, { contentType, upsert: false })

        if (uploadError) {
          setActionError(`Unable to publish the submitted photo: ${uploadError.message}`)
          return
        }

        publicPhotoUrl = supabase.storage
          .from(approvedPhotoBucket)
          .getPublicUrl(approvedPhotoPath).data.publicUrl
      }

      const { error } = await supabase.rpc('approve_old_phone_submission', {
        submission_id: submission.id,
        public_photo_url: publicPhotoUrl,
      })

      if (error) {
        if (approvedPhotoPath) {
          const { error: cleanupError } = await supabase.storage
            .from(approvedPhotoBucket)
            .remove([approvedPhotoPath])
          setActionError(
            cleanupError
              ? `Unable to approve ${submission.brand} ${submission.model}: ${error.message}. Photo cleanup also failed: ${cleanupError.message}`
              : `Unable to approve ${submission.brand} ${submission.model}: ${error.message}`,
          )
        } else {
          setActionError(`Unable to approve ${submission.brand} ${submission.model}: ${error.message}`)
        }
        return
      }

      setSubmissions((current) => current.filter((entry) => entry.id !== submission.id))
      await loadApprovedPhones()
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Unable to approve this phone. Please try again.',
      )
    } finally {
      setApprovingId(null)
    }
  }

  async function deleteSubmission(submission: Submission) {
    if (!window.confirm(`Permanently delete the pending ${submission.brand} ${submission.model} submission?`)) {
      return
    }

    setDeletingId(submission.id)
    setActionError('')

    try {
      const { data: photoPath, error } = await supabase.rpc(
        'delete_pending_old_phone_submission',
        { submission_id: submission.id },
      )

      if (error) {
        setActionError(`Unable to delete ${submission.brand} ${submission.model}: ${error.message}`)
        return
      }

      setSubmissions((current) => current.filter((entry) => entry.id !== submission.id))

      if (photoPath) {
        const { error: photoDeleteError } = await supabase.storage
          .from(photoBucket)
          .remove([photoPath])

        if (photoDeleteError) {
          setActionError(
            `The submission was deleted, but its photo could not be removed: ${photoDeleteError.message}`,
          )
        }
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Unable to delete this submission. Please try again.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  async function deleteApprovedPhone(phone: ApprovedPhone) {
    if (!window.confirm(`Permanently remove ${phone.brand} ${phone.model} from Buy Phones?`)) {
      return
    }

    setDeletingApprovedId(phone.id)
    setActionError('')

    try {
      const { data: imageUrl, error } = await supabase.rpc(
        'delete_approved_phone_listing',
        { phone_id: phone.id },
      )

      if (error) {
        setActionError(`Unable to remove ${phone.brand} ${phone.model}: ${error.message}`)
        return
      }

      setApprovedPhones((current) => current.filter((entry) => entry.id !== phone.id))

      if (typeof imageUrl === 'string') {
        const photoPath = getApprovedPhotoPath(imageUrl)
        if (photoPath) {
          const { error: photoDeleteError } = await supabase.storage
            .from(approvedPhotoBucket)
            .remove([photoPath])

          if (photoDeleteError) {
            setActionError(
              `The listing was removed, but its photo could not be deleted: ${photoDeleteError.message}`,
            )
          }
        }
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Unable to remove this approved phone. Please try again.',
      )
    } finally {
      setDeletingApprovedId(null)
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
          <p className="mt-2 text-sm leading-6 text-slate-600">Only an authorized phone marketplace admin can review seller submissions.</p>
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
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin/accounting" className="inline-flex text-sm font-medium text-blue-700 hover:text-blue-900">
            &larr; Accounting Home
          </Link>
          <button type="button" onClick={() => void signOut()} className="text-sm font-medium text-gray-600 hover:text-gray-900">
            Sign out
          </button>
        </div>

        <header className="mb-6 mt-5">
          <p className="text-sm font-semibold uppercase tracking-wide text-amber-700">Marketplace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Phone dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Manage store inventory, review seller submissions, and publish phones to the customer storefront.</p>
        </header>

        {pageError && (
          <div role="alert" className="mb-5 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
            <p>{pageError}</p>
            <button type="button" onClick={() => void loadSubmissions()} className="shrink-0 font-semibold underline underline-offset-2">
              Try again
            </button>
          </div>
        )}
        {actionError && <p role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}

        <section className="mb-10 rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Store inventory</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Add a phone to the storefront</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                New listings are published immediately on the customer Buy Phones page.
              </p>
            </div>
            <Link href="/phones" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
              View storefront <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <form ref={storePhoneFormRef} className="space-y-5" onSubmit={addStorePhone}>
            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-sm font-semibold text-slate-800">Phone details</legend>
              <div>
                <label htmlFor="store-phone-brand" className="mb-1 block text-sm font-medium text-slate-700">Brand</label>
                <input id="store-phone-brand" required maxLength={80} value={newBrand} onChange={(event) => setNewBrand(event.target.value)} placeholder="e.g. Samsung" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="store-phone-model" className="mb-1 block text-sm font-medium text-slate-700">Model</label>
                <input id="store-phone-model" required maxLength={120} value={newModel} onChange={(event) => setNewModel(event.target.value)} placeholder="e.g. Galaxy S24" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="store-phone-storage" className="mb-1 block text-sm font-medium text-slate-700">Storage / RAM</label>
                <input id="store-phone-storage" required maxLength={80} value={newStorage} onChange={(event) => setNewStorage(event.target.value)} placeholder="e.g. 256 GB / 8 GB RAM" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="store-phone-condition" className="mb-1 block text-sm font-medium text-slate-700">Condition</label>
                <select id="store-phone-condition" value={newCondition} onChange={(event) => setNewCondition(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100">
                  <option>Brand New</option>
                  <option>Like New</option>
                  <option>Excellent</option>
                  <option>Good</option>
                  <option>Fair</option>
                </select>
              </div>
              <div>
                <label htmlFor="store-phone-price" className="mb-1 block text-sm font-medium text-slate-700">Price (₹)</label>
                <input id="store-phone-price" required type="number" min="1" max="10000000" step="1" value={newPrice} onChange={(event) => setNewPrice(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label htmlFor="store-phone-photo" className="mb-1 block text-sm font-medium text-slate-700">Phone photo (optional, max 5 MB)</label>
                <input id="store-phone-photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setNewPhoto(event.target.files?.[0] ?? null)} className="block w-full text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-blue-700 hover:file:bg-blue-100" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="store-phone-notes" className="mb-1 block text-sm font-medium text-slate-700">Notes (optional)</label>
                <textarea id="store-phone-notes" maxLength={1000} rows={3} value={newNotes} onChange={(event) => setNewNotes(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
              </div>
            </fieldset>

            {addPhoneError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{addPhoneError}</p>}
            {addPhoneSuccess && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{addPhoneSuccess}</p>}

            <button type="submit" disabled={isAddingPhone} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-blue-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-60">
              {isAddingPhone ? 'Adding phone...' : 'Add to live inventory'}
            </button>
          </form>
        </section>

        {isLoading && <p role="status" className="py-12 text-center text-sm text-slate-600">Loading pending submissions...</p>}
        {!isLoading && !pageError && submissions.length === 0 && (
          <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">There are no pending phone submissions.</p>
        )}

        <div className="space-y-4">
          {submissions.map((submission) => (
            <article key={submission.id} className="grid gap-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[180px_minmax(0,1fr)_auto] md:items-center">
              <div className="flex h-40 items-center justify-center overflow-hidden rounded-lg bg-slate-100 text-5xl">
                {submission.photo_url
                  ? <Image src={submission.photo_url} alt={`${submission.brand} ${submission.model}`} fill unoptimized sizes="180px" className="object-contain" />
                  : <span aria-label="No phone photo supplied">📱</span>}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Pending review</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">{submission.brand} {submission.model}</h2>
                <p className="mt-2 text-sm text-slate-600">
                  {[submission.storage_capacity, submission.condition].filter(Boolean).join(' · ')}
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">{formatPrice(submission.expected_price)}</p>
                <p className="mt-3 text-sm text-slate-700">
                  Seller: {submission.seller_name} ·{' '}
                  <a className="font-medium text-blue-700 hover:underline" href={`tel:${submission.seller_phone}`}>{submission.seller_phone}</a>
                  {submission.seller_city ? ` · ${submission.seller_city}` : ''}
                </p>
                <p className="mt-1 text-xs text-slate-500">Submitted {new Date(submission.created_at).toLocaleString()}</p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
                <button
                  type="button"
                  onClick={() => void approveSubmission(submission)}
                  disabled={approvingId !== null || deletingId !== null}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {approvingId === submission.id ? 'Approving...' : 'Approve & publish'}
                </button>
                <button
                  type="button"
                  onClick={() => void deleteSubmission(submission)}
                  disabled={approvingId !== null || deletingId !== null}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingId === submission.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>

        <section className="mt-12">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Approved phones</h2>
              <p className="mt-1 text-sm text-slate-600">These listings are visible in Buy Phones.</p>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
              {approvedPhones.length} listed
            </span>
          </div>

          {approvedLoadError && (
            <div role="alert" className="mb-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
              <p>{approvedLoadError}</p>
              <button type="button" onClick={() => void loadApprovedPhones()} className="shrink-0 font-semibold underline underline-offset-2">
                Try again
              </button>
            </div>
          )}
          {isLoadingApproved && (
            <p role="status" className="py-8 text-center text-sm text-slate-600">Loading approved phones...</p>
          )}
          {!isLoadingApproved && !approvedLoadError && approvedPhones.length === 0 && (
            <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No phones have been approved yet.
            </p>
          )}
          {!isLoadingApproved && !approvedLoadError && approvedPhones.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {approvedPhones.map((phone) => (
                <article key={phone.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="relative flex h-44 items-center justify-center bg-slate-100 text-5xl">
                    {phone.image_url ? (
                      <Image
                        src={phone.image_url}
                        alt={`${phone.brand} ${phone.model}`}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-contain"
                      />
                    ) : (
                      <span aria-label="No phone photo supplied">📱</span>
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Published</p>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">{phone.brand} {phone.model}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {[phone.storage_capacity, phone.condition].filter(Boolean).join(' · ') || 'Details not provided'}
                    </p>
                    <p className="mt-2 text-lg font-bold text-slate-900">{formatPrice(phone.price)}</p>
                    <button
                      type="button"
                      onClick={() => void deleteApprovedPhone(phone)}
                      disabled={deletingApprovedId !== null || approvingId !== null || deletingId !== null}
                      className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingApprovedId === phone.id ? 'Removing...' : 'Delete listing'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
