import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import PhoneMarketplace from '@/components/PhoneMarketplace'

export const metadata: Metadata = {
  title: 'Phones | ShreeShyams.in',
  description: 'Browse phones, sell an old phone, or add new store inventory.',
}

export default function PhonesPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <PhoneMarketplace />
      </main>
      <footer className="mt-12 border-t border-gray-200 bg-white py-8 text-center text-sm text-gray-500">
        <p className="font-semibold text-gray-800">ShreeShyams.in — Phones</p>
        <p className="mt-1">Buy and sell phones with trusted local support.</p>
      </footer>
    </div>
  )
}
