import type { Metadata } from 'next'
import PhoneApprovals from '@/components/admin/PhoneApprovals'

export const metadata: Metadata = {
  title: 'Phone approvals | ShreeShyams.in',
  description: 'Review and approve submitted phones.',
}

export default function PhoneApprovalsPage() {
  return <PhoneApprovals />
}
