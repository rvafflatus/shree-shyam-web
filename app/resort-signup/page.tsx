import type { Metadata } from 'next'
import ResortSignupForm from './ResortSignupForm'

export const metadata: Metadata = {
  title: 'Create a Hotel Workspace | Shree Shyam',
  robots: { index: false, follow: false },
}

export default function ResortSignupPage() {
  return <ResortSignupForm />
}
