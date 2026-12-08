import type { Metadata } from 'next'
import PhoneApprovals from '@/components/admin/PhoneApprovals'

export const metadata: Metadata = {
  title: 'Phone dashboard | ShreeShyams.in',
  description: 'Manage phone inventory and review seller submissions.',
}

export default function PhoneApprovalsPage() {
  return <PhoneApprovals />
}
