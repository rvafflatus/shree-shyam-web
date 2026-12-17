import type { Metadata } from 'next'
import GoshalaAuthForm from '@/components/goshala-management/GoshalaAuthForm'

export const metadata: Metadata = {
  title: 'Register a Goshala Workspace | Shree Shyam',
  robots: { index: false, follow: false },
}

export default function GoshalaRegisterPage() {
  return <GoshalaAuthForm mode="register" />
}
