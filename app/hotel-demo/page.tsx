import type { Metadata } from 'next'
import HotelDemo from '@/components/hotel-demo/HotelDemo'

export const metadata: Metadata = {
  title: 'Vernacular Hotel PMS Demo | Shree Shyam',
  description: 'Explore a Hindi-first hotel property management demo for front desk, guest services and channel operations.',
  robots: { index: false, follow: false },
}

export default function HotelDemoPage() {
  return <HotelDemo />
}
