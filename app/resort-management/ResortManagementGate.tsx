'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import { Hotel } from 'lucide-react'
import HotelDemo from '@/components/hotel-demo/HotelDemo'
import HotelWorkspaceSetup from './HotelWorkspaceSetup'
import { DEMO_PROPERTY_ID } from '@/components/hotel-demo/data'
import { createClient } from '@/utils/supabase/client'

type AuthState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'signed-in'; userId: string }

type WorkspaceState =
  | { status: 'loading' }
  | { status: 'error'; userId: string; message: string }
  | { status: 'onboarding'; userId: string }
  | { status: 'setup'; userId: string; propertyId: string; name: string; city: string }
  | { status: 'ready'; userId: string; propertyId: string }

const resortLoginUrl = '/resort-login'

export default function ResortManagementGate() {
  const router = useRouter()
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null)
  const [auth, setAuth] = useState<AuthState>({ status: 'loading' })
  const [workspace, setWorkspace] = useState<WorkspaceState>({ status: 'loading' })
  const [isCreating, setIsCreating] = useState(false)
  const [createError, setCreateError] = useState('')

  useEffect(() => {
    let active = true
    let subscription: ReturnType<SupabaseClient['auth']['onAuthStateChange']>['data']['subscription'] | undefined

    void Promise.resolve()
      .then(() => createClient())
      .then((client) => {
        if (!active) return
        setSupabase(client)

        const {
          data: { subscription: authSubscription },
        } = client.auth.onAuthStateChange((_event, session) => {
          if (!active) return
          if (!session) {
            setAuth({ status: 'loading' })
            router.replace(resortLoginUrl)
          } else {
            setAuth({ status: 'signed-in', userId: session.user.id })
          }
        })
        subscription = authSubscription

        return client.auth.getSession().then(({ data, error }) => {
          if (!active) return
          if (error) {
            setAuth({ status: 'error', message: `Unable to verify your sign-in: ${error.message}` })
          } else if (data.session) {
            setAuth({ status: 'signed-in', userId: data.session.user.id })
          } else {
            router.replace(resortLoginUrl)
          }
        })
      })
      .catch((error: unknown) => {
        if (active) {
          setAuth({
            status: 'error',
            message: error instanceof Error ? error.message : 'Unable to verify your sign-in.',
          })
        }
      })

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [router])

  const signedInUserId = auth.status === 'signed-in' ? auth.userId : null

  useEffect(() => {
    if (!supabase || !signedInUserId) return
    let active = true

    void Promise.resolve(
      supabase
        .from('hotel_property_members')
        .select('property_id')
        .eq('user_id', signedInUserId)
        .eq('role', 'owner')
        .maybeSingle(),
    )
    .then(async ({ data, error }) => {
        if (!active) return
        if (error) {
          setWorkspace({
            status: 'error',
            userId: signedInUserId,
            message: `Unable to load your hotel workspace: ${error.message}`,
          })
        } else if (data?.property_id && data.property_id !== DEMO_PROPERTY_ID) {
          const { data: property, error: propertyError } = await supabase
            .from('hotel_properties')
            .select('id, name, city, workspace_setup_complete')
            .eq('id', data.property_id)
            .maybeSingle()

          if (!active) return
          if (propertyError) {
            setWorkspace({
              status: 'error',
              userId: signedInUserId,
              message: `Unable to load your hotel details: ${propertyError.message}`,
            })
          } else if (!property) {
            setWorkspace({
              status: 'error',
              userId: signedInUserId,
              message: 'Your owner account has no matching hotel property. Please contact support.',
            })
          } else if (property.workspace_setup_complete) {
            setWorkspace({ status: 'ready', userId: signedInUserId, propertyId: property.id })
          } else {
            setWorkspace({
              status: 'setup',
              userId: signedInUserId,
              propertyId: property.id,
              name: property.name,
              city: property.city,
            })
          }
        } else {
          setWorkspace({ status: 'onboarding', userId: signedInUserId })
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setWorkspace({
            status: 'error',
            userId: signedInUserId,
            message: error instanceof Error ? error.message : 'Unable to load your hotel workspace.',
          })
        }
      })

    return () => {
      active = false
    }
  }, [signedInUserId, supabase])

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !signedInUserId) return

    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('hotelName') ?? '').trim()
    const city = String(formData.get('city') ?? '').trim()
    setCreateError('')
    setIsCreating(true)

    try {
      const { data, error } = await supabase.rpc('create_hotel_property', {
        p_name: name,
        p_city: city,
      })
      if (error) throw new Error(error.message)
      if (typeof data !== 'string') {
        throw new Error('The database did not return a hotel property ID.')
      }
      setWorkspace({ status: 'setup', userId: signedInUserId, propertyId: data, name, city })
    } catch (error) {
      setCreateError(error instanceof Error ? error.message : 'Unable to create the hotel workspace.')
    } finally {
      setIsCreating(false)
    }
  }

  if (auth.status === 'error') {
    return <GateMessage title="Sign-in unavailable" message={auth.message} href={resortLoginUrl} linkText="Return to sign in" />
  }

  if (auth.status !== 'signed-in' || !supabase) {
    return <GateLoading message="Checking your hotel account…" />
  }

  if (workspace.status === 'ready' && workspace.userId === signedInUserId) {
    return <HotelDemo propertyId={workspace.propertyId} />
  }

  if (workspace.status === 'setup' && workspace.userId === signedInUserId) {
    return (
      <HotelWorkspaceSetup
        propertyId={workspace.propertyId}
        initialName={workspace.name}
        initialCity={workspace.city}
        onComplete={() => {
          setWorkspace({
            status: 'ready',
            userId: workspace.userId,
            propertyId: workspace.propertyId,
          })
        }}
      />
    )
  }

  if (workspace.status === 'onboarding' && workspace.userId === signedInUserId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
        <section className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-7 shadow-2xl">
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
            <Hotel size={24} />
          </span>
          <h1 className="mt-5 text-center text-xl font-semibold">Set up your hotel workspace</h1>
          <p className="mt-2 text-center text-sm text-slate-300">
            Create a private property space. Your rooms and records will be isolated from other hotels.
          </p>
          <form className="mt-6 space-y-4" onSubmit={createWorkspace}>
            <label className="block text-sm font-medium text-slate-200">
              Hotel / property name
              <input name="hotelName" required maxLength={120} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white" />
            </label>
            <label className="block text-sm font-medium text-slate-200">
              City
              <input name="city" required maxLength={120} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white" />
            </label>
            {createError && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-sm text-red-200">{createError}</p>}
            <button type="submit" disabled={isCreating} className="w-full rounded-lg bg-amber-400 px-4 py-2.5 font-semibold text-slate-950 disabled:opacity-60">
              {isCreating ? 'Creating workspace…' : 'Create my hotel workspace'}
            </button>
          </form>
        </section>
      </main>
    )
  }

  if (workspace.status === 'error' && workspace.userId === signedInUserId) {
    return <GateMessage title="Hotel workspace unavailable" message={workspace.message} href={resortLoginUrl} linkText="Try signing in again" />
  }

  return <GateLoading message="Loading your private hotel workspace…" />
}

function GateLoading({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <p role="status" className="text-sm text-slate-200">{message}</p>
    </main>
  )
}

function GateMessage({ title, message, href, linkText }: { title: string; message: string; href: string; linkText: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-7 text-center shadow-2xl">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
          <Hotel size={24} />
        </span>
        <h1 className="mt-5 text-xl font-semibold">{title}</h1>
        <p role="alert" className="mt-2 break-words text-sm text-red-200">{message}</p>
        <nav aria-label="Workspace recovery navigation" className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm font-semibold">
          <a className="text-amber-300 underline" href={href}>{linkText}</a>
          <Link className="text-slate-300 underline hover:text-white" href="/">Shree Shyam home</Link>
          <Link className="text-slate-300 underline hover:text-white" href="/resort-demo">Resort website demo</Link>
          <Link className="text-slate-300 underline hover:text-white" href="/resort-management-access">Management access options</Link>
        </nav>
      </section>
    </main>
  )
}
