import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchHotelRows } from './hotel-rows.ts'

function mockClient(rows, serverLimit, changeAfterFirstPage = false) {
  let requests = 0
  return {
    from() {
      let after = ''
      let limit = 0
      return {
        select() { return this },
        eq() { return this },
        order() { return this },
        limit(value) { limit = value; return this },
        gt(_column, value) { after = value; return this },
        then(resolve) {
          requests += 1
          const current = changeAfterFirstPage && requests > 1 ? rows.slice(0, -1) : rows
          const remaining = current.filter((row) => row.id > after)
          return Promise.resolve(resolve({
            data: remaining.slice(0, Math.min(limit, serverLimit)),
            count: remaining.length,
            error: null,
          }))
        },
      }
    },
  }
}

test('loads every row even when the server page limit is smaller than requested', async () => {
  const rows = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id }))
  assert.deepEqual(await fetchHotelRows(mockClient(rows, 2), 'hotel_payments', 'property'), rows)
  assert.deepEqual(await fetchHotelRows(mockClient([], 2), 'hotel_payments', 'property'), [])
})

test('reports changes during pagination instead of returning incomplete records', async () => {
  const rows = ['a', 'b', 'c'].map((id) => ({ id }))
  await assert.rejects(fetchHotelRows(mockClient(rows, 1, true), 'hotel_payments', 'property'), /changed while loading/)
})
