import type { Metadata } from 'next'
import GoshalaManagementGate from '@/components/goshala-management/GoshalaManagementGate'

export const metadata: Metadata = {
  title: 'Goshala Management | Shree Shyam',
  robots: { index: false, follow: false },
}

export default function GoshalaPage() {
  return <GoshalaManagementGate />
}
