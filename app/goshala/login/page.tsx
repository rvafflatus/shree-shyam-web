import type { Metadata } from 'next'
import GoshalaAuthForm from '@/components/goshala-management/GoshalaAuthForm'

export const metadata: Metadata = {
  title: 'Goshala Management Sign In | Shree Shyam',
  robots: { index: false, follow: false },
}

export default function GoshalaLoginPage() {
  return <GoshalaAuthForm mode="login" />
}
