'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';

export default function ResetPasswordPage() {
  const [supabase] = useState(createClient);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isRecoverySession, setIsRecoverySession] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    let isActive = true;

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!isActive) return;

      if (error) {
        setErrorMessage(`Unable to verify your reset link: ${error.message}`);
      } else {
        setIsRecoverySession(Boolean(data.session));
      }
      setIsCheckingSession(false);
    }).catch((error: unknown) => {
      if (!isActive) return;

      setErrorMessage(
        error instanceof Error
          ? `Unable to verify your reset link: ${error.message}`
          : 'Unable to verify your reset link.',
      );
      setIsCheckingSession(false);
    });

    return () => {
      isActive = false;
    };
  }, [supabase]);

  async function handlePasswordUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (password !== confirmPassword) {
      setErrorMessage('The passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMessage(error.message);
        return;
      }

      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setErrorMessage(
          `Your password was updated, but sign-out failed: ${signOutError.message}. Please return to sign in.`,
        );
        return;
      }

      setSuccessMessage('Your password has been updated. You can now sign in with your new password.');
      setIsRecoverySession(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update your password. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
          Shree Shyam Accounting
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950">
          Choose a new password
        </h1>

        {isCheckingSession ? (
          <p className="mt-4 text-sm text-slate-600">Verifying your reset link...</p>
        ) : successMessage ? (
          <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">
            {successMessage}
          </p>
        ) : isRecoverySession ? (
          <form className="mt-6 space-y-4" onSubmit={handlePasswordUpdate}>
            <div>
              <label
                htmlFor="new-password"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                New password
              </label>
              <input
                id="new-password"
                name="new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label
                htmlFor="confirm-password"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Confirm new password
              </label>
              <input
                id="confirm-password"
                name="confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            </div>
            {errorMessage && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
                {errorMessage}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
            >
              {isSubmitting ? 'Updating password...' : 'Update password'}
            </button>
          </form>
        ) : (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            {errorMessage || 'This password reset link is invalid or has expired. Request a new one from the sign-in page.'}
          </p>
        )}

        {!isCheckingSession && (
          <nav aria-label="Account recovery navigation" className="mt-5 flex flex-wrap gap-4 text-sm font-medium">
            <Link href="/login" className="text-blue-700 hover:text-blue-800">Back to sign in</Link>
            <Link href="/" className="text-slate-600 hover:text-slate-900">Shree Shyam home</Link>
          </nav>
        )}
      </section>
    </main>
  );
}
