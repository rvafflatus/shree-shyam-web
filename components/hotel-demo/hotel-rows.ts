import type { SupabaseClient } from '@supabase/supabase-js'
import type { HotelTable } from './data'

export async function fetchHotelRows(client: SupabaseClient, table: HotelTable, propertyId: string) {
  const rows: Record<string, unknown>[] = []
  let lastId: string | null = null
  let expectedCount: number | null = null

  while (true) {
    let query = client.from(table).select('*', { count: 'exact' })
      .eq('property_id', propertyId).order('id').limit(500)
    if (lastId) query = query.gt('id', lastId)
    const { data, error, count } = await query
    if (error) throw new Error(`Unable to load ${table}: ${error.message}`)
    if (count === null || !data) throw new Error(`Unable to verify the complete ${table} records.`)
    if (expectedCount === null) expectedCount = count
    if (rows.length + count !== expectedCount) {
      throw new Error(`${table} changed while loading. Please reload to get complete records.`)
    }
    if (count === 0) return rows
    if (data.length === 0) throw new Error(`Unable to load all ${table} records.`)

    for (const row of data) {
      if (typeof row.id !== 'string' || (lastId !== null && row.id <= lastId)) {
        throw new Error(`Unable to verify the order of ${table} records.`)
      }
      rows.push(row)
      lastId = row.id
    }
    if (rows.length === expectedCount) return rows
  }
}
