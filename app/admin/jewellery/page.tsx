import type { Metadata } from 'next'
import JewelleryApprovals from '@/components/admin/JewelleryApprovals'

export const metadata: Metadata = {
  title: 'Jewellery approvals | ShreeShyams.in',
  description: 'Review and approve artificial jewellery submissions.',
}

export default function JewelleryApprovalsPage() {
  return <JewelleryApprovals />
}
