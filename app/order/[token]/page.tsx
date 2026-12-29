import type { Metadata } from 'next'
import RoomOrder from '@/components/room-order/RoomOrder'

export const metadata: Metadata = {
  title: 'Room service',
  robots: { index: false, follow: false },
}

export default async function RoomOrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  return <RoomOrder token={token} />
}
