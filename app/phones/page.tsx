import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import PhoneMarketplace from '@/components/PhoneMarketplace'
import SiteFooter from '@/components/SiteFooter'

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
      <SiteFooter />
    </div>
  )
}
