import assert from 'node:assert/strict'
import test from 'node:test'
import { bookingReportCsv, buildBookingReport, emptyReportFilters } from './reports.ts'

const data = {
  rooms: [
    { id: 'r1', room_number: 101, category: 'Deluxe' },
    { id: 'r2', room_number: 102, category: 'Standard' },
  ],
  reservations: [
    { id: 'b1', room_id: 'r1', booking_code: 'B1', guest_name: 'Asha', guest_phone: '12345', source: 'Direct', status: 'checked_out', check_in: '2026-12-01', check_out: '2026-12-04', total_amount: 1000, paid_amount: 800 },
    { id: 'b2', room_id: 'r2', booking_code: 'B2', guest_name: 'Rahul', guest_phone: '67890', source: 'Walk-in', status: 'confirmed', check_in: '2026-12-04', check_out: '2026-12-06', total_amount: 500, paid_amount: 200 },
    { id: 'b3', room_id: 'r2', booking_code: 'B3', guest_name: 'Neha', guest_phone: '22222', source: 'Direct', status: 'cancelled', check_in: '2026-12-07', check_out: '2026-12-08', total_amount: 300, paid_amount: 0 },
  ],
  payments: [
    { id: 'p1', room_id: 'r1', reservation_id: 'b1', payment_mode: 'Cash', amount: 300, created_at: '2026-11-01T10:00:00Z' },
    { id: 'p2', room_id: 'r1', reservation_id: 'b1', payment_mode: 'UPI', amount: 500, created_at: '2026-12-10T10:00:00Z' },
    { id: 'p3', room_id: 'r2', reservation_id: 'b2', payment_mode: 'UPI', amount: 200, created_at: '2026-12-04T10:00:00Z' },
  ],
  orders: [{ room_id: 'r1', reservation_id: 'b1', total_amount: 100 }],
}

test('stay dates overlap inclusively with the selected days and exclude checkout day', () => {
  const report = buildBookingReport(data, { ...emptyReportFilters, startDate: '2026-12-04', endDate: '2026-12-04' })
  assert.deepEqual(report.rows.map((row) => row.reservation.id), ['b2'])
  assert.equal(report.received, 200)
  assert.equal(report.estimatedBalance, 300)
})

test('room, category, source, status, guest and payment filters combine', () => {
  const report = buildBookingReport(data, {
    ...emptyReportFilters,
    startDate: '2026-12-02',
    endDate: '2026-12-02',
    roomId: 'r1',
    category: 'Deluxe',
    source: 'Direct',
    status: 'checked_out',
    search: 'ASHA',
    paymentMode: 'UPI',
  })
  assert.equal(report.rows.length, 1)
  assert.equal(report.received, 500)
  assert.equal(report.roomCharges, 1000)
  assert.equal(report.rows[0].estimatedBalance, 300)
  assert.equal(buildBookingReport(data, { ...emptyReportFilters, search: '67890' }).rows[0].reservation.id, 'b2')
})

test('unlinked or inconsistent transactions do not produce a misleading balance', () => {
  const unlinked = {
    ...data,
    payments: [...data.payments, { room_id: 'r1', reservation_id: null, payment_mode: 'Cash', amount: 100 }],
  }
  const report = buildBookingReport(unlinked, { ...emptyReportFilters, roomId: 'r1' })
  assert.equal(report.rows[0].estimatedBalance, null)
  assert.equal(report.estimatedBalance, null)
  assert.equal(report.unlinkedPayments, 1)
  assert.equal(report.unlinkedPaymentRecords.length, 1)
  assert.equal(report.unlinkedPaymentRecords[0].reservation_id, null)
  assert.equal(report.received, 800)
  const inconsistent = { ...data, payments: data.payments.filter((payment) => payment.id !== 'p1') }
  assert.equal(buildBookingReport(inconsistent, { ...emptyReportFilters, roomId: 'r1' }).estimatedBalance, null)
  const wrongRoom = {
    ...data,
    payments: [...data.payments, { room_id: 'r2', reservation_id: 'b1', payment_mode: 'Cash', amount: 50 }],
  }
  const wrongRoomReport = buildBookingReport(wrongRoom, emptyReportFilters)
  assert.equal(wrongRoomReport.unlinkedPayments, 1)
  assert.equal(wrongRoomReport.unlinkedPaymentRecords[0].amount, 50)
  assert.equal(wrongRoomReport.received, 1000)
  assert.ok(wrongRoomReport.rows.filter((row) => row.reservation.status !== 'cancelled')
    .every((row) => row.estimatedBalance === null))
})

test('empty matches and cancelled bookings have no calculated balance', () => {
  const empty = buildBookingReport(data, { ...emptyReportFilters, search: 'not found' })
  assert.equal(empty.rows.length, 0)
  assert.equal(empty.received, 0)
  const cancelled = buildBookingReport(data, { ...emptyReportFilters, status: 'cancelled' })
  assert.equal(cancelled.rows[0].estimatedBalance, null)
  assert.equal(cancelled.estimatedBalance, 0)
})

test('CSV exports only selected bookings and escapes spreadsheet formulas', () => {
  const unsafe = {
    ...data,
    reservations: data.reservations.map((booking) => booking.id === 'b1'
      ? { ...booking, guest_name: '=SUM(1,2)', guest_phone: '+9112345' }
      : booking),
  }
  const report = buildBookingReport(unsafe, { ...emptyReportFilters, roomId: 'r1' })
  const csv = bookingReportCsv(report.rows)
  assert.match(csv, /"'=SUM\(1,2\)"/)
  assert.match(csv, /"'\+9112345"/)
  assert.match(csv, /"B1"/)
  assert.doesNotMatch(csv, /"B2"/)
})
