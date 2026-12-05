'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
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
          <h1 className="mt-1 text-3xl font-extrabold text-gray-900">Jewellery approvals</h1>
        </div>
        <Link href="/artificial-jewellery" className="text-sm font-semibold text-blue-700 hover:text-blue-900">
          View public catalogue
        </Link>
      </div>

      {!isAdmin && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">You are not authorized to review jewellery submissions.</p>}
      {pageError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{pageError}</p>}
      {actionError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{actionError}</p>}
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
