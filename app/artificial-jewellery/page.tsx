import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import ArtificialJewelleryMarketplace from '@/components/ArtificialJewelleryMarketplace'
import SiteFooter from '@/components/SiteFooter'

export const metadata: Metadata = {
  title: 'Artificial Jewellery | ShreeShyams.in',
  description: 'Browse artificial jewellery and list your own pieces on ShreeShyams.in.',
}

export default function ArtificialJewelleryPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow">
        <ArtificialJewelleryMarketplace />
      </main>
      <SiteFooter />
    </div>
  )
}
