import type { Metadata } from 'next'
import CustomizedHoodieMarketplace from '@/components/CustomizedHoodieMarketplace'

export const metadata: Metadata = {
  title: 'Customized Hoodies | ShreeShyams.in',
  description: 'Browse sample customized hoodie designs and enquire for your own design.',
}

export default function CustomizedHoodiesPage() {
  return <CustomizedHoodieMarketplace />
}
