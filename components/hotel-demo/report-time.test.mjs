import assert from 'node:assert/strict'
import test from 'node:test'
import { formatIndiaPaymentTime, formatIndiaReportDate, formatIndiaReportTime, indiaDateKey } from './report-time.ts'

test('Indian reporting date changes at midnight IST, not midnight UTC', () => {
  const beforeMidnight = new Date('2026-12-31T18:29:59Z')
  const afterMidnight = new Date('2026-12-31T18:30:00Z')

  assert.equal(indiaDateKey(beforeMidnight), '2026-12-31')
  assert.equal(indiaDateKey(afterMidnight), '2027-01-01')
  assert.equal(indiaDateKey(new Date('2027-01-01T00:15:00+05:30')), '2027-01-01')
})

test('report and payment timestamps show Indian date and time', () => {
  const date = new Date('2026-12-31T18:30:00Z')

  assert.equal(formatIndiaReportDate(date), 'Friday, 1 January 2027')
  assert.equal(formatIndiaReportTime(date), '12:00 am IST')
  assert.equal(formatIndiaPaymentTime(date), '01/01/2027, 00:00:00 IST')
})
