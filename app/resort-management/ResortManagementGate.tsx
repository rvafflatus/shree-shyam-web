'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Session, SupabaseClient } from '@supabase/supabase-js'
import { Hotel } from 'lucide-react'
import HotelDemo from '@/components/hotel-demo/HotelDemo'
import { isAccountingAdmin } from '@/utils/accounting/access'
import { createClient } from '@/utils/supabase/client'

type GateState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'denied' }
  | { status: 'ready'; ownerId: string }

const resortLoginUrl = '/login?next=%2Fresort-management'

export default function ResortManagementGate() {
  const router = useRouter()
  const [gate, setGate] = useState<GateState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    let subscription: ReturnType<SupabaseClient['auth']['onAuthStateChange']>['data']['subscription'] | undefined

    function handleSession(session: Session | null) {
      if (!active) return
      if (!session) {
        setGate({ status: 'loading' })
        router.replace(resortLoginUrl)
      } else if (!isAccountingAdmin(session.user)) {
        setGate({ status: 'denied' })
      } else {
        setGate({ status: 'ready', ownerId: session.user.id })
      }
    }

    void Promise.resolve()
      .then(() => createClient())
      .then((client) => {
        if (!active) return
        const {
          data: { subscription: authSubscription },
        } = client.auth.onAuthStateChange((_event, session) => handleSession(session))
        subscription = authSubscription
        return client.auth.getSession().then(({ data, error }) => {
          if (!active) return
          if (error) {
            setGate({ status: 'error', message: `Unable to verify your sign-in: ${error.message}` })
            return
          }
          handleSession(data.session)
        })
      })
      .catch((error: unknown) => {
        if (active) {
          setGate({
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

  if (gate.status === 'ready') {
    return <HotelDemo ownerUserId={gate.ownerId} />
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-7 text-center shadow-2xl">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
          <Hotel size={24} />
        </span>
        {gate.status === 'loading' ? (
          <>
            <h1 className="mt-5 text-xl font-semibold">Checking your resort account…</h1>
            <p className="mt-2 text-sm text-slate-300">Your private resort workspace will open after sign-in.</p>
          </>
        ) : gate.status === 'denied' ? (
          <>
            <h1 className="mt-5 text-xl font-semibold">Owner account required</h1>
            <p className="mt-2 text-sm text-slate-300">Sign in with your configured Shree Shyam owner/admin account.</p>
            <a className="mt-5 inline-block rounded-lg bg-amber-400 px-4 py-2 font-semibold text-slate-950" href={resortLoginUrl}>
              Sign in
            </a>
          </>
        ) : (
          <>
            <h1 className="mt-5 text-xl font-semibold">Resort database unavailable</h1>
            <p role="alert" className="mt-2 break-words text-sm text-red-200">{gate.message}</p>
            <a className="mt-5 inline-block text-sm font-semibold text-amber-300 underline" href={resortLoginUrl}>
              Return to sign in
            </a>
          </>
        )}
      </section>
    </main>
  )
}
