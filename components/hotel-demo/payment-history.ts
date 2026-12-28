import type { HotelPayment, HotelReservation } from './data'

export function sortPaymentHistory(payments: HotelPayment[]): HotelPayment[] {
  return [...payments].sort((a, b) =>
    Date.parse(a.created_at) - Date.parse(b.created_at) || a.id.localeCompare(b.id),
  )
}

export function roomPaymentHistory(payments: HotelPayment[], roomId: string, reservationId?: string) {
  const roomPayments = payments.filter((payment) => payment.room_id === roomId)
  return {
    linked: sortPaymentHistory(roomPayments.filter((payment) => reservationId && payment.reservation_id === reservationId)),
    unlinked: sortPaymentHistory(roomPayments.filter((payment) => !payment.reservation_id)),
  }
}

export function paymentReservationId(
  reservations: HotelReservation[],
  roomId: string,
  selectedReservationId?: string | null,
): { id: string | null; error?: never } | { error: string; id?: never } {
  if (selectedReservationId && !reservations.some((booking) =>
    booking.id === selectedReservationId && booking.room_id === roomId && booking.status === 'checked_out')) {
    return { error: 'The selected booking is not a checked-out booking for this room.' }
  }
  return {
    id: selectedReservationId === undefined
      ? reservations.find((booking) => booking.room_id === roomId && booking.status === 'checked_in')?.id ?? null
      : selectedReservationId,
  }
}
