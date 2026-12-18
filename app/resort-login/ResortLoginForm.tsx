'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'

export default function ResortLoginForm() {
  const router = useRouter()
  const [supabase] = useState(createClient)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [hasActiveSession, setHasActiveSession] = useState(false)
  const [isResettingPassword, setIsResettingPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let active = true

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) {
        setErrorMessage(`Unable to check your session: ${error.message}`)
      } else {
        setHasActiveSession(Boolean(data.session))
      }
    }).catch((error: unknown) => {
      if (active) {
        setErrorMessage(error instanceof Error ? error.message : 'Unable to check your session.')
      }
    })

    return () => {
      active = false
    }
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
    setIsSubmitting(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      if (isResettingPassword) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw new Error(error.message)
        setSuccessMessage('If an account exists for this email, a password reset link is on its way.')
        return
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) throw new Error(error.message)
      router.replace('/resort-management')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to continue. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-300">Hotel Management Portal</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">
          {isResettingPassword ? 'Reset your password' : 'Sign in to your hotel'}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          {isResettingPassword
            ? 'Enter your owner account email and we will send a password reset link.'
            : 'Sign in with the owner account created for your hotel.'}
        </p>

        {hasActiveSession && !isResettingPassword && (
          <div className="mt-5 rounded-lg border border-amber-300/20 bg-amber-950/30 p-3 text-sm text-amber-100">
            <p>You are already signed in. The sign-in form remains available below.</p>
            <button
              type="button"
              onClick={() => void signOutCurrentSession()}
              disabled={isSubmitting}
              className="mt-2 font-semibold underline underline-offset-2 hover:text-white disabled:opacity-60"
            >
              Sign out to switch accounts
            </button>
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-medium text-slate-200">
            Email address
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400"
            />
          </label>

          {!isResettingPassword && (
            <label className="block text-sm font-medium text-slate-200">
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white outline-none focus:border-amber-400"
              />
            </label>
          )}

          {errorMessage && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-sm text-red-200">{errorMessage}</p>}
          {successMessage && <p role="status" className="rounded-lg bg-emerald-950/60 p-3 text-sm text-emerald-200">{successMessage}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-amber-400 px-4 py-2.5 font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting
              ? (isResettingPassword ? 'Sending reset link…' : 'Signing in…')
              : (isResettingPassword ? 'Send reset link' : 'Sign in to management')}
          </button>

          {isResettingPassword ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setIsResettingPassword(false)
                setErrorMessage('')
                setSuccessMessage('')
              }}
              className="w-full text-sm font-medium text-slate-300 hover:text-white"
            >
              Back to sign in
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setIsResettingPassword(true)
                setErrorMessage('')
                setSuccessMessage('')
              }}
              className="w-full text-sm font-medium text-amber-300 hover:text-amber-200"
            >
              Forgot password?
            </button>
          )}
        </form>

        {!isResettingPassword && (
          <p className="mt-5 text-center text-sm text-slate-300">
            New hotel owner?{' '}
            <a className="font-semibold text-amber-300 underline" href="/resort-signup">
              Create a hotel account
            </a>
          </p>
        )}
        <p className="mt-4 text-center text-xs text-slate-400">
          <Link className="underline hover:text-white" href="/resort-management-access">Management options</Link>
          {' · '}
          <Link className="underline hover:text-white" href="/">Shree Shyam home</Link>
        </p>
      </section>
    </main>
  )
}
