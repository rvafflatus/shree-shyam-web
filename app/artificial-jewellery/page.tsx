import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import ArtificialJewelleryMarketplace from '@/components/ArtificialJewelleryMarketplace'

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
      <footer className="mt-12 border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-500">
        <p className="font-semibold text-gray-800">ShreeShyams.in — Artificial Jewellery</p>
        <p className="mt-1">Discover occasion wear and everyday favourites from local sellers.</p>
      </footer>
    </div>
  )
}
