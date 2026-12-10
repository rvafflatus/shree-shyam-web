import type { Metadata } from 'next'
import JewelleryApprovals from '@/components/admin/JewelleryApprovals'

export const metadata: Metadata = {
  title: 'Jewellery inventory | ShreeShyams.in',
  description: 'Manage artificial jewellery inventory and review seller submissions.',
}

export default function JewelleryApprovalsPage() {
  return <JewelleryApprovals />
}
