import type { SupabaseClient } from '@supabase/supabase-js'
import type { HotelMenuItem } from './data'

export type MenuDraft = {
  name: string
  hindiName: string
  category: string
  price: string
  isVeg: boolean
  isAvailable: boolean
}

export const emptyMenuDraft: MenuDraft = {
  name: '',
  hindiName: '',
  category: '',
  price: '',
  isVeg: true,
  isAvailable: true,
}

export function menuDraftFromItem(item: HotelMenuItem): MenuDraft {
  return {
    name: item.name_en,
    hindiName: item.name_hi === item.name_en ? '' : item.name_hi,
    category: item.category,
    price: String(item.price),
    isVeg: item.is_veg,
    isAvailable: item.is_available,
  }
}

export function makeMenuItem(draft: MenuDraft, propertyId: string, id: string, existing?: HotelMenuItem):
  { item: HotelMenuItem; error?: never } | { error: string; item?: never } {
  const name = draft.name.trim()
  const category = draft.category.trim()
  if (!name || !category) return { error: 'Enter a dish name and category.' }
  const price = draft.price.trim()
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(price)) {
    return { error: 'Enter a valid price from 0 to 9999999999.99, with at most two decimal places.' }
  }
  return {
    item: {
      id,
      property_id: propertyId,
      name_en: name,
      name_hi: draft.hindiName.trim() || name,
      category,
      price: Number(price),
      is_veg: draft.isVeg,
      is_available: draft.isAvailable,
      icon: existing?.icon ?? '🍽️',
    },
  }
}

export async function persistMenuItem(table: ReturnType<SupabaseClient['from']>, item: HotelMenuItem) {
  const { data, error } = await table.upsert(item).select('id').single()
  if (error) throw error
  if (!data || data.id !== item.id) throw new Error('The saved item could not be verified.')
}
