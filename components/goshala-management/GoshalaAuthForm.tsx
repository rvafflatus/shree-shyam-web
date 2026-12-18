'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PawPrint, ShieldCheck } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { DEMO_EMAIL, DEMO_PASSWORD, DEMO_SESSION_KEY } from './data'

type GoshalaAuthFormProps = { mode: 'login' | 'register' }

export default function GoshalaAuthForm({ mode }: GoshalaAuthFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState(mode === 'login' ? DEMO_EMAIL : '')
  const [password, setPassword] = useState(mode === 'login' ? DEMO_PASSWORD : '')
  const [goshalaName, setGoshalaName] = useState('')
  const [trusteeName, setTrusteeName] = useState('')
  const [cityState, setCityState] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResettingPassword, setIsResettingPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let active = true
    if (sessionStorage.getItem(DEMO_SESSION_KEY) === 'true') {
      router.replace('/goshala')
      return () => { active = false }
    }

    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      void Promise.resolve()
        .then(() => createClient().auth.getSession())
        .then(({ data, error }) => {
          if (!active) return
          if (error) setErrorMessage(`Unable to check your session: ${error.message}`)
          else if (data.session) router.replace('/goshala')
        })
        .catch((error: unknown) => {
          if (active) setErrorMessage(error instanceof Error ? error.message : 'Unable to check your session.')
        })
    }
    return () => { active = false }
  }, [router])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      if (mode === 'login' && isResettingPassword) {
        const supabase = createClient()
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw new Error(error.message)
        setSuccessMessage('If an account exists for this email, a password reset link is on its way.')
        return
      }

      if (mode === 'login' && email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) {
        sessionStorage.setItem(DEMO_SESSION_KEY, 'true')
        router.replace('/goshala')
        return
      }

      const supabase = createClient()
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              goshala_signup: true,
              goshala_name: goshalaName.trim(),
              trustee_name: trusteeName.trim(),
              city_state: cityState.trim(),
            },
            emailRedirectTo: `${window.location.origin}/goshala`,
          },
        })
        if (error) throw new Error(error.message)
        if (data.session) {
          router.replace('/goshala')
          return
        }
        setSuccessMessage('Your Goshala registration is ready. Confirm your email, then sign in to open the private workspace.')
        return
      }

      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) throw new Error(error.message)
      router.replace('/goshala')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to continue. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const registering = mode === 'register'
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <section className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-8">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-amber-400 text-slate-950"><PawPrint size={25} /></span>
        <p className="mt-5 text-center text-sm font-semibold uppercase tracking-wide text-amber-300">Goshala Management Portal</p>
        <h1 className="mt-2 text-center text-2xl font-bold tracking-tight">
          {registering ? 'Register your Goshala' : isResettingPassword ? 'Reset your password' : 'Sign in to your Goshala'}
        </h1>
        <p className="mt-2 text-center text-sm leading-6 text-slate-300">
          {registering
            ? 'Create a private workspace for your Goshala and its seva records.'
            : isResettingPassword
              ? 'Enter your account email and we will send a password reset link.'
              : 'Sign in with your Goshala owner email and password.'}
        </p>

        {!registering && !isResettingPassword && <div className="mt-5 rounded-xl border border-emerald-300/20 bg-emerald-950/30 p-3 text-xs leading-5 text-emerald-100">
          <div className="flex items-center gap-2 font-semibold text-emerald-200"><ShieldCheck size={15} /> Presentation demo login</div>
          <p className="mt-1">Email: <b>{DEMO_EMAIL}</b><br />Password: <b>{DEMO_PASSWORD}</b></p>
          <p className="mt-1 text-[11px] text-emerald-100/70">This opens an isolated sample workspace; changes stay in this browser session.</p>
        </div>}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          {registering && <>
            <label className="block text-sm font-medium text-slate-200">Goshala name
              <input required maxLength={120} autoComplete="organization" value={goshalaName} onChange={(event) => setGoshalaName(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400" />
            </label>
            <label className="block text-sm font-medium text-slate-200">Trustee / Manager name
              <input required maxLength={120} autoComplete="name" value={trusteeName} onChange={(event) => setTrusteeName(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400" />
            </label>
            <label className="block text-sm font-medium text-slate-200">City / State
              <input required maxLength={120} autoComplete="address-level2" value={cityState} onChange={(event) => setCityState(event.target.value)} placeholder="e.g. Jaipur, Rajasthan" className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400" />
            </label>
          </>}

          <label className="block text-sm font-medium text-slate-200">Email address
            <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400" />
          </label>

          {!isResettingPassword && <label className="block text-sm font-medium text-slate-200">Password
            <input type="password" autoComplete={registering ? 'new-password' : 'current-password'} required minLength={registering ? 8 : undefined} value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400" />
            {registering && <small className="mt-1 block text-xs text-slate-400">Use at least 8 characters.</small>}
          </label>}

          {errorMessage && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-sm text-red-200">{errorMessage}</p>}
          {successMessage && <p role="status" className="rounded-lg bg-emerald-950/60 p-3 text-sm text-emerald-200">{successMessage}</p>}

          <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-amber-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
            {isSubmitting ? 'Please wait…' : registering ? 'Create Goshala workspace' : isResettingPassword ? 'Send reset link' : 'Sign in to management'}
          </button>

          {isResettingPassword && <button type="button" onClick={() => { setIsResettingPassword(false); setErrorMessage(''); setSuccessMessage('') }} className="w-full text-sm font-medium text-slate-300 hover:text-white">Back to sign in</button>}
        </form>

        {!registering && !isResettingPassword && <button type="button" onClick={() => { setIsResettingPassword(true); setErrorMessage(''); setSuccessMessage('') }} className="mt-4 w-full text-sm font-medium text-amber-300 hover:text-amber-200">Forgot password?</button>}
        <p className="mt-5 text-center text-sm text-slate-300">
          {registering ? 'Already registered?' : 'New to Goshala Management?'}{' '}
          <a className="font-semibold text-amber-300 underline" href={registering ? '/goshala/login' : '/goshala/register'}>
            {registering ? 'Sign in' : 'Register a Goshala'}
          </a>
        </p>
        <p className="mt-4 text-center text-xs text-slate-400">
          <Link className="underline hover:text-white" href="/">Shree Shyam home</Link>
          {' · '}
          <a className="underline hover:text-white" href="/shree-shyam-goshala">Goshala story</a>
        </p>
      </section>
    </main>
  )
}
