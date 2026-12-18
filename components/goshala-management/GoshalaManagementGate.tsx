'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PawPrint } from 'lucide-react'
import GoshalaManagement from './GoshalaManagement'
import { DEMO_GOSHALA_ID, DEMO_GOSHALA_NAME, DEMO_SESSION_KEY } from './data'
import { createClient } from '@/utils/supabase/client'

type GateState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tenantId: string; name: string; cityState: string; demo: boolean }

const loginUrl = '/goshala/login'

export default function GoshalaManagementGate() {
  const router = useRouter()
  const [workspace, setWorkspace] = useState<GateState>({ status: 'loading' })

  useEffect(() => {
    let active = true
    let supabase: ReturnType<typeof createClient> | null = null
    let subscription: ReturnType<ReturnType<typeof createClient>['auth']['onAuthStateChange']>['data']['subscription'] | undefined

    async function loadWorkspace(userId: string) {
      if (!supabase) return
      const { data: membership, error: membershipError } = await supabase
        .from('goshala_members')
        .select('goshala_id')
        .eq('user_id', userId)
        .eq('role', 'owner')
        .maybeSingle()

      if (!active) return
      if (membershipError) {
        setWorkspace({ status: 'error', message: `Unable to load your Goshala membership: ${membershipError.message}` })
        return
      }
      if (!membership?.goshala_id) {
        setWorkspace({ status: 'error', message: 'Your account has no Goshala workspace. Register a Goshala account or contact support.' })
        return
      }

      const { data: goshala, error: goshalaError } = await supabase
        .from('goshala_accounts')
        .select('id, name, city_state')
        .eq('id', membership.goshala_id)
        .maybeSingle()

      if (!active) return
      if (goshalaError) {
        setWorkspace({ status: 'error', message: `Unable to load your Goshala details: ${goshalaError.message}` })
      } else if (!goshala) {
        setWorkspace({ status: 'error', message: 'Your Goshala workspace could not be found. Please contact support.' })
      } else {
        setWorkspace({ status: 'ready', tenantId: goshala.id, name: goshala.name, cityState: goshala.city_state, demo: false })
      }
    }

    void Promise.resolve().then(async () => {
      if (new URLSearchParams(window.location.search).get('demo') === '1') {
        sessionStorage.setItem(DEMO_SESSION_KEY, 'true')
        setWorkspace({
          status: 'ready',
          tenantId: DEMO_GOSHALA_ID,
          name: DEMO_GOSHALA_NAME,
          cityState: 'Jaipur, Rajasthan',
          demo: true,
        })
        router.replace('/goshala')
        return
      }

      if (sessionStorage.getItem(DEMO_SESSION_KEY) === 'true') {
        setWorkspace({
          status: 'ready',
          tenantId: DEMO_GOSHALA_ID,
          name: DEMO_GOSHALA_NAME,
          cityState: 'Jaipur, Rajasthan',
          demo: true,
        })
        return
      }

      supabase = createClient()
      const client = supabase
      const { data: authState } = client.auth.onAuthStateChange((_event, session) => {
        if (!active) return
        if (!session) {
          router.replace(loginUrl)
          return
        }
        void loadWorkspace(session.user.id)
      })
      subscription = authState.subscription
      const { data: sessionData, error } = await client.auth.getSession()
      if (!active) return
      if (error) {
        setWorkspace({ status: 'error', message: `Unable to verify your sign-in: ${error.message}` })
      } else if (sessionData.session) {
        await loadWorkspace(sessionData.session.user.id)
      } else {
        router.replace(loginUrl)
      }
    }).catch((error: unknown) => {
      if (active) {
        setWorkspace({
          status: 'error',
          message: error instanceof Error ? error.message : 'Unable to connect to the Goshala sign-in service.',
        })
      }
    })

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [router])

  async function logout() {
    if (workspace.status === 'ready' && workspace.demo) {
      sessionStorage.removeItem(DEMO_SESSION_KEY)
      router.replace(loginUrl)
      return
    }
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
    router.replace(loginUrl)
  }

  if (workspace.status === 'ready') {
    return <GoshalaManagement
      tenantId={workspace.tenantId}
      goshalaName={workspace.name}
      cityState={workspace.cityState}
      isDemo={workspace.demo}
      onLogout={logout}
    />
  }

  if (workspace.status === 'error') {
    return <GateMessage title="Goshala workspace unavailable" message={workspace.message} />
  }

  return <main className="flex min-h-screen items-center justify-center bg-[#f5f6f2] px-4 text-slate-800">
    <p role="status" className="flex items-center gap-3 text-sm text-slate-600"><PawPrint size={20} className="text-emerald-700" />Checking your Goshala account…</p>
  </main>
}

function GateMessage({ title, message }: { title: string; message: string }) {
  return <main className="flex min-h-screen items-center justify-center bg-[#f5f6f2] px-4 text-slate-800">
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-xl">
      <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800"><PawPrint size={24} /></span>
      <h1 className="mt-5 text-xl font-semibold">{title}</h1>
      <p role="alert" className="mt-2 break-words text-sm text-red-700">{message}</p>
      <nav aria-label="Workspace recovery navigation" className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-3 text-sm font-semibold">
        <a className="text-emerald-800 underline" href={loginUrl}>Return to sign in</a>
        <Link className="text-emerald-800 underline" href="/">Shree Shyam home</Link>
        <a className="text-emerald-800 underline" href="/shree-shyam-goshala">Goshala story</a>
      </nav>
    </section>
  </main>
}
