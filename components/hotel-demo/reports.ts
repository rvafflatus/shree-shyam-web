import type { HotelDemoData, HotelPayment, HotelReservation, HotelRoom } from './data'

export type ReportFilters = {
  startDate: string
  endDate: string
  roomId: string
  category: string
  status: string
  source: string
  paymentMode: string
  search: string
}

export const emptyReportFilters: ReportFilters = {
  startDate: '',
  endDate: '',
  roomId: '',
  category: '',
  status: '',
  source: '',
  paymentMode: '',
  search: '',
}

export type ReportRow = {
  reservation: HotelReservation
  room: HotelRoom | undefined
  extras: number
  payments: HotelPayment[]
  matchingPayments: HotelPayment[]
  estimatedBalance: number | null
}

export function buildBookingReport(data: HotelDemoData, filters: ReportFilters) {
  const rooms = new Map(data.rooms.map((room) => [room.id, room]))
  const reservations = new Map(data.reservations.map((reservation) => [reservation.id, reservation]))
  const paymentsByBooking = new Map<string, HotelPayment[]>()
  const extrasByBooking = new Map<string, number>()
  const unlinkedRooms = new Set<string>()
  const unlinkedPaymentRecords: HotelPayment[] = []
  let unlinkedPayments = 0
  let unlinkedOrders = 0

  for (const payment of data.payments) {
    const reservation = payment.reservation_id ? reservations.get(payment.reservation_id) : undefined
    if (!reservation || reservation.room_id !== payment.room_id) {
      unlinkedPayments += 1
      unlinkedPaymentRecords.push(payment)
      unlinkedRooms.add(payment.room_id)
      if (reservation) unlinkedRooms.add(reservation.room_id)
      continue
    }
    const payments = paymentsByBooking.get(reservation.id) ?? []
    payments.push(payment)
    paymentsByBooking.set(reservation.id, payments)
  }
  for (const order of data.orders) {
    const reservation = order.reservation_id ? reservations.get(order.reservation_id) : undefined
    if (!reservation || reservation.room_id !== order.room_id) {
      unlinkedOrders += 1
      unlinkedRooms.add(order.room_id)
      if (reservation) unlinkedRooms.add(reservation.room_id)
      continue
    }
    extrasByBooking.set(reservation.id, (extrasByBooking.get(reservation.id) ?? 0) + Number(order.total_amount))
  }

  const query = filters.search.trim().toLocaleLowerCase()
  const rows: ReportRow[] = []
  for (const reservation of data.reservations) {
    const room = rooms.get(reservation.room_id)
    if (filters.startDate && reservation.check_out <= filters.startDate) continue
    if (filters.endDate && reservation.check_in > filters.endDate) continue
    if (filters.roomId && reservation.room_id !== filters.roomId) continue
    if (filters.category && room?.category !== filters.category) continue
    if (filters.status && reservation.status !== filters.status) continue
    if (filters.source && reservation.source !== filters.source) continue
    if (query && ![reservation.guest_name, reservation.guest_phone, reservation.booking_code, String(room?.room_number ?? '')]
      .some((value) => value.toLocaleLowerCase().includes(query))) continue

    const payments = paymentsByBooking.get(reservation.id) ?? []
    const matchingPayments = filters.paymentMode
      ? payments.filter((payment) => payment.payment_mode === filters.paymentMode)
      : payments
    if (filters.paymentMode && matchingPayments.length === 0) continue

    const extras = extrasByBooking.get(reservation.id) ?? 0
    const paid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0)
    const balanceKnown = Boolean(room) && !unlinkedRooms.has(reservation.room_id) &&
      Math.abs(Number(reservation.paid_amount) - paid) < 0.01
    const estimatedBalance = reservation.status !== 'cancelled' && balanceKnown
      ? Math.max(0, Number(reservation.total_amount) + extras - paid)
      : null
    rows.push({ reservation, room, extras, payments, matchingPayments, estimatedBalance })
  }

  rows.sort((a, b) => b.reservation.check_in.localeCompare(a.reservation.check_in) ||
    a.reservation.booking_code.localeCompare(b.reservation.booking_code))
  const matchingPayments = rows.flatMap((row) => row.matchingPayments)
  const activeRows = rows.filter((row) => row.reservation.status !== 'cancelled')
  const estimatedBalance = activeRows.every((row) => row.estimatedBalance !== null)
    ? activeRows.reduce((sum, row) => sum + (row.estimatedBalance ?? 0), 0)
    : null

  return {
    rows,
    matchingPayments,
    roomCharges: rows.reduce((sum, row) => sum + Number(row.reservation.total_amount), 0),
    received: matchingPayments.reduce((sum, payment) => sum + Number(payment.amount), 0),
    estimatedBalance,
    unlinkedPayments,
    unlinkedPaymentRecords,
    unlinkedOrders,
  }
}

export function bookingReportCsv(rows: ReportRow[]): string {
  const cells: Array<Array<string | number>> = [[
    'Room', 'Category (current)', 'Guest', 'Phone', 'Booking code', 'Check-in date',
    'Check-out date', 'Expected arrival time', 'Status', 'Source', 'Room charge',
    'Linked extras', 'Matching payments', 'All linked payments', 'Estimated balance',
  ]]
  for (const row of rows) {
    cells.push([
      row.room?.room_number ?? '',
      row.room?.category ?? '',
      row.reservation.guest_name,
      row.reservation.guest_phone,
      row.reservation.booking_code,
      row.reservation.check_in,
      row.reservation.check_out,
      row.reservation.arrival_time ?? '',
      row.reservation.status,
      row.reservation.source,
      Number(row.reservation.total_amount),
      row.extras,
      row.matchingPayments.reduce((sum, payment) => sum + Number(payment.amount), 0),
      row.payments.reduce((sum, payment) => sum + Number(payment.amount), 0),
      row.estimatedBalance ?? '',
    ])
  }
  return cells.map((row) => row.map((cell) => {
    const text = String(cell)
    const safeText = typeof cell === 'string' && /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text
    return `"${safeText.replace(/"/g, '""')}"`
  }).join(',')).join('\r\n')
}
