import assert from 'node:assert/strict'
import test from 'node:test'
import { paymentReservationId, roomPaymentHistory, sortPaymentHistory } from './payment-history.ts'

const payments = [
  { id: 'later', room_id: 'r1', reservation_id: 'b1', created_at: '2026-12-28T15:00:00Z' },
  { id: 'earlier', room_id: 'r1', reservation_id: 'b1', created_at: '2026-12-28T10:00:00Z' },
  { id: 'old-guest', room_id: 'r1', reservation_id: 'b2', created_at: '2026-12-27T10:00:00Z' },
  { id: 'unlinked', room_id: 'r1', reservation_id: null, created_at: '2026-12-28T11:00:00Z' },
  { id: 'other-room', room_id: 'r2', reservation_id: 'b1', created_at: '2026-12-28T12:00:00Z' },
]

test('only the current stay payments are attributed to its guest, in chronological order', () => {
  const history = roomPaymentHistory(payments, 'r1', 'b1')
  assert.deepEqual(history.linked.map((payment) => payment.id), ['earlier', 'later'])
  assert.deepEqual(history.unlinked.map((payment) => payment.id), ['unlinked'])
  assert.deepEqual(roomPaymentHistory(payments, 'r1').linked, [])
  assert.deepEqual(payments.map((payment) => payment.id), ['later', 'earlier', 'old-guest', 'unlinked', 'other-room'])
})

test('history sorts by actual timestamp, including differing time zone offsets', () => {
  const items = [
    { id: 'one', created_at: '2026-12-28T15:00:00+05:30' },
    { id: 'two', created_at: '2026-12-28T10:00:00Z' },
  ]
  assert.deepEqual(sortPaymentHistory(items).map((payment) => payment.id), ['one', 'two'])
})

test('checkout balance payments require a valid explicitly selected room booking or unlinked choice', () => {
  const bookings = [
    { id: 'current', room_id: 'r1', status: 'checked_in' },
    { id: 'previous', room_id: 'r1', status: 'checked_out' },
    { id: 'other', room_id: 'r2', status: 'checked_out' },
  ]
  assert.equal(paymentReservationId(bookings, 'r1').id, 'current')
  assert.equal(paymentReservationId(bookings, 'r1', 'previous').id, 'previous')
  assert.equal(paymentReservationId(bookings, 'r1', null).id, null)
  assert.ok(paymentReservationId(bookings, 'r1', 'other').error)
  assert.ok(paymentReservationId(bookings, 'r1', 'current').error)
})
