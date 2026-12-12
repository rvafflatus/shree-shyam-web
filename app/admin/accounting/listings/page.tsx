import type { Metadata } from 'next'
import ProductListings from '@/components/admin/ProductListings'

export const metadata: Metadata = {
  title: 'Product listings | ShreeShyams.in',
  description: 'Add and manage phone and customized hoodie listings.',
}

export default function ProductListingsPage() {
  return <ProductListings />
}
