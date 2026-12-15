import type { Metadata } from 'next'
import ResortLoginForm from './ResortLoginForm'

export const metadata: Metadata = {
  title: 'Hotel Management Sign In | Shree Shyam',
  robots: { index: false, follow: false },
}

export default function ResortLoginPage() {
  return <ResortLoginForm />
}
