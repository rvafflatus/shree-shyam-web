import type { Metadata } from 'next'
import ResortManagementGate from './ResortManagementGate'

export const metadata: Metadata = {
  title: 'Private Resort Management | Shree Shyam',
  robots: { index: false, follow: false },
}

export default function ResortManagementPage() {
  return <ResortManagementGate />
}
