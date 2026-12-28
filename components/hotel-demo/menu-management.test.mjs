import assert from 'node:assert/strict'
import test from 'node:test'
import { emptyMenuDraft, makeMenuItem, menuDraftFromItem, persistMenuItem } from './menu-management.ts'

test('creates a property-scoped menu item with optional Hindi fallback', () => {
  const result = makeMenuItem({ ...emptyMenuDraft, name: '  Chai ', category: ' Drinks ', price: '45.50' }, 'hotel', 'item')
  assert.deepEqual(result.item, {
    id: 'item', property_id: 'hotel', name_en: 'Chai', name_hi: 'Chai',
    category: 'Drinks', price: 45.5, is_veg: true, is_available: true, icon: '🍽️',
  })
})

test('editing preserves the icon and accepts an unavailable non-vegetarian dish', () => {
  const original = makeMenuItem({ ...emptyMenuDraft, name: 'Curry', hindiName: 'करी', category: 'Main', price: '100' }, 'hotel', 'id').item
  original.icon = '🍛'
  const draft = { ...menuDraftFromItem(original), price: '150.25', isVeg: false, isAvailable: false }
  const result = makeMenuItem(draft, 'hotel', original.id, original).item
  assert.equal(result.name_hi, 'करी')
  assert.equal(result.icon, '🍛')
  assert.equal(result.price, 150.25)
  assert.equal(result.is_veg, false)
  assert.equal(result.is_available, false)
})

test('rejects blank names, categories and prices outside supported precision or range', () => {
  const valid = { ...emptyMenuDraft, name: 'Tea', category: 'Drink', price: '0' }
  assert.ok(makeMenuItem({ ...valid, name: ' ' }, 'hotel', 'id').error)
  assert.ok(makeMenuItem({ ...valid, category: ' ' }, 'hotel', 'id').error)
  for (const price of ['', '-1', '1.999', '10000000000', 'NaN']) {
    assert.ok(makeMenuItem({ ...valid, price }, 'hotel', 'id').error, price)
  }
  assert.equal(makeMenuItem({ ...valid, price: '9999999999.99' }, 'hotel', 'id').item.price, 9999999999.99)
})

test('persists the scoped item and reports database errors or unverified saves', async () => {
  const item = makeMenuItem({ ...emptyMenuDraft, name: 'Tea', category: 'Drink', price: '20' }, 'hotel', 'item').item
  const table = (result) => ({
    upsert(row) {
      assert.deepEqual(row, item)
      return { select: () => ({ single: async () => result }) }
    },
  })
  await persistMenuItem(table({ data: { id: 'item' }, error: null }), item)
  await assert.rejects(persistMenuItem(table({ data: null, error: new Error('Permission denied') }), item), /Permission denied/)
  await assert.rejects(persistMenuItem(table({ data: { id: 'other' }, error: null }), item), /could not be verified/)
})
