'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function ResortSignupForm() {
  const router = useRouter()
  const [supabase] = useState(createClient)
  const [hotelName, setHotelName] = useState('')
  const [city, setCity] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasActiveSession, setHasActiveSession] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [confirmationMessage, setConfirmationMessage] = useState('')

  useEffect(() => {
    let active = true
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) setErrorMessage(`Unable to check your session: ${error.message}`)
      else setHasActiveSession(Boolean(data.session))
    }).catch((error: unknown) => {
      if (active) {
        setErrorMessage(error instanceof Error ? error.message : 'Unable to check your session.')
      }
    })
    return () => { active = false }
  }, [supabase])

  async function signOutCurrentSession() {
    setIsSubmitting(true)
    setErrorMessage('')
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw new Error(error.message)
      setHasActiveSession(false)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to sign out. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (hasActiveSession) {
      setErrorMessage('Sign out of the current account before creating a separate hotel workspace.')
      return
    }
    setIsSubmitting(true)
    setErrorMessage('')
    setConfirmationMessage('')

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            hotel_signup: true,
            hotel_name: hotelName.trim(),
            hotel_city: city.trim(),
          },
          emailRedirectTo: `${window.location.origin}/resort-management`,
        },
      })

      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (data.session) {
        router.replace('/resort-management')
        return
      }

      setConfirmationMessage(
        'Your hotel account is set up. Confirm your email, then sign in to open your private management portal.',
      )
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to create the hotel account.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <section className="w-full max-w-lg rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-300">Hotel Management Portal</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Create your hotel account</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Your private hotel workspace is created with this owner account. Use the same email and password to manage it on your devices.
        </p>

        {hasActiveSession && (
          <div className="mt-5 rounded-lg border border-amber-300/20 bg-amber-950/30 p-3 text-sm text-amber-100">
            <p>You are already signed in. Sign out before registering a separate owner account.</p>
            <button
              type="button"
              onClick={() => void signOutCurrentSession()}
              disabled={isSubmitting}
              className="mt-2 font-semibold underline underline-offset-2 hover:text-white disabled:opacity-60"
            >
              Sign out to create another account
            </button>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-200">
            Hotel / property name
            <input
              required
              maxLength={120}
              autoComplete="organization"
              value={hotelName}
              onChange={(event) => setHotelName(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            City
            <input
              required
              maxLength={120}
              autoComplete="address-level2"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Owner email
            <input
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400"
            />
          </label>
          <label className="block text-sm font-medium text-slate-200">
            Password
            <input
              required
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400"
            />
          </label>

          {errorMessage && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-sm text-red-200">{errorMessage}</p>}
          {confirmationMessage && <p role="status" className="rounded-lg bg-emerald-950/60 p-3 text-sm text-emerald-200">{confirmationMessage}</p>}

          <button
            type="submit"
            disabled={isSubmitting || hasActiveSession}
            className="w-full rounded-lg bg-amber-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Creating workspace…' : 'Create hotel account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-300">
          Already have an account?{' '}
          <a className="font-semibold text-amber-300 underline" href="/resort-login">
            Sign in
          </a>
        </p>
        <p className="mt-4 text-center text-xs text-slate-400">
          <Link className="underline hover:text-white" href="/resort-management-access">Management options</Link>
          {' · '}
          <Link className="underline hover:text-white" href="/">Shree Shyam home</Link>
        </p>
      </section>
    </main>
  )
}
