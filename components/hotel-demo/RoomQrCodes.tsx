'use client'

import { useEffect, useState } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { KeyRound, Printer, QrCode, RefreshCw } from 'lucide-react'
import { toDataURL } from 'qrcode'
import { createId, type HotelRoom } from './data'
import styles from './HotelDemo.module.css'

type RoomCode = { roomId: string; roomNumber: number; url: string; image: string }

type StayPin = { reservationId: string; pin: string; locked: boolean }

const CODES_TABLE = 'hotel_room_qr_codes'
const PINS_TABLE = 'hotel_stay_pins'

// PINs by room, for guests who are checked in now.
async function fetchPins(database: SupabaseClient, propertyId: string) {
  const { data, error } = await database.from(PINS_TABLE)
    .select('reservation_id, pin, failed_attempts, hotel_reservations!inner(room_id, created_at)')
    .eq('property_id', propertyId)
    .eq('hotel_reservations.status', 'checked_in')
  if (error) throw error
  const rows = data as unknown as Array<{ reservation_id: string; pin: string; failed_attempts: number; hotel_reservations: { room_id: string; created_at: string } }>
  rows.sort((a, b) => Date.parse(a.hotel_reservations.created_at) - Date.parse(b.hotel_reservations.created_at))
  return Object.fromEntries(rows.map((row): [string, StayPin] => [
    row.hotel_reservations.room_id,
    { reservationId: row.reservation_id, pin: row.pin, locked: row.failed_attempts >= 5 },
  ]))
}

function printCodes(hotelName: string, codes: RoomCode[]) {
  const page = window.open('', '_blank')
  if (!page) return false
  page.document.title = `${hotelName} · Room QR codes`
  const style = page.document.createElement('style')
  style.textContent = 'body{font-family:sans-serif;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:16px}article{border:1px dashed #555;text-align:center;padding:16px;break-inside:avoid}img{width:220px;height:220px}'
  page.document.head.append(style)
  const images = codes.map((code) => {
    const card = page.document.createElement('article')
    const image = page.document.createElement('img')
    image.src = code.image
    for (const [tag, text] of [['h2', hotelName], ['h1', `Room ${code.roomNumber}`]]) {
      const heading = page.document.createElement(tag)
      heading.textContent = text
      card.append(heading)
    }
    const caption = page.document.createElement('p')
    caption.textContent = 'Scan to order food · खाना मंगाने के लिए स्कैन करें'
    card.append(image, caption)
    page.document.body.append(card)
    return image
  })
  void Promise.all(images.map((image) => image.decode())).then(() => page.print())
  return true
}

export default function RoomQrCodes({ client, propertyId, hotelName, rooms }: {
  client: SupabaseClient | null
  propertyId: string
  hotelName: string
  rooms: HotelRoom[]
}) {
  const [codes, setCodes] = useState<RoomCode[]>([])
  const [siteUrl, setSiteUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  // null until the saved setting has been read.
  const [enabled, setEnabled] = useState<boolean | null>(null)

  useEffect(() => {
    if (!client) return
    let active = true
    void client.from('hotel_properties').select('qr_ordering_enabled').eq('id', propertyId).single()
      .then(({ data, error: readError }) => {
        if (!active) return
        if (readError) setError(`Could not read the QR ordering setting: ${readError.message}`)
        else setEnabled(Boolean(data.qr_ordering_enabled))
      })
    return () => {
      active = false
    }
  }, [client, propertyId])

  const [pins, setPins] = useState<Record<string, StayPin>>({})
  const showingCodes = enabled === true && codes.length > 0

  // Check-ins and wrong attempts happen while the codes are on screen.
  useEffect(() => {
    if (!client || !showingCodes) return
    const timer = window.setInterval(() => {
      void fetchPins(client, propertyId).then(setPins).catch((caught) => console.error('Unable to refresh stay PINs.', caught))
    }, 5_000)
    return () => window.clearInterval(timer)
  }, [client, propertyId, showingCodes])

  function changeEnabled(next: boolean) {
    void run(async (database) => {
      const { error: saveError } = await database.from('hotel_properties')
        .update({ qr_ordering_enabled: next })
        .eq('id', propertyId)
        .select('id')
        .single()
      if (saveError) throw saveError
      setEnabled(next)
    })
  }

  async function run(action: (database: SupabaseClient) => Promise<void>) {
    if (!client) {
      setError('QR ordering needs the cloud database, which is not connected.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await action(client)
    } catch (caught) {
      const message = typeof caught === 'object' && caught !== null && 'message' in caught ? String(caught.message) : 'Database error.'
      setError(`QR ordering could not be updated: ${message}`)
    } finally {
      setBusy(false)
    }
  }

  async function loadCodes(database: SupabaseClient) {
    const base = new URL(siteUrl.trim() || window.location.origin).origin
    // Existing tokens are kept, so codes already printed keep working.
    const created = await database.from(CODES_TABLE).upsert(
      rooms.map((room) => ({ room_id: room.id, property_id: propertyId })),
      { onConflict: 'room_id', ignoreDuplicates: true },
    )
    if (created.error) throw created.error
    const stored = await database.from(CODES_TABLE).select('room_id, token').eq('property_id', propertyId)
    if (stored.error) throw stored.error
    const tokens = new Map(stored.data.map((row) => [row.room_id as string, row.token as string]))
    setPins(await fetchPins(database, propertyId))
    const sorted = [...rooms].sort((a, b) => a.room_number - b.room_number)
    setCodes(await Promise.all(sorted.filter((room) => tokens.has(room.id)).map(async (room) => {
      const url = `${base}/order/${tokens.get(room.id)}`
      return { roomId: room.id, roomNumber: room.room_number, url, image: await toDataURL(url, { width: 440, margin: 2 }) }
    })))
  }

  function replaceCode(code: RoomCode) {
    if (!window.confirm(`Make a new QR code for Room ${code.roomNumber}? The printed one will stop working.`)) return
    void run(async (database) => {
      const { error: updateError } = await database.from(CODES_TABLE)
        .update({ token: createId().replaceAll('-', '') })
        .eq('room_id', code.roomId)
      if (updateError) throw updateError
      await loadCodes(database)
    })
  }

  function replacePin(roomNumber: number, stay: StayPin) {
    if (!window.confirm(`Make a new PIN for Room ${roomNumber}? Tell the guest the new one.`)) return
    void run(async (database) => {
      const pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10_000).padStart(4, '0')
      const { error: updateError } = await database.from(PINS_TABLE)
        .update({ pin, failed_attempts: 0 })
        .eq('reservation_id', stay.reservationId)
        .select('reservation_id')
        .single()
      if (updateError) throw updateError
      setPins(await fetchPins(database, propertyId))
    })
  }

  return (
    <section className={styles.surfaceCard}>
      <div className={styles.surfaceHeader}>
        <div><p className={styles.eyebrow}>ROOM SERVICE</p><h2>Room QR codes</h2></div>
        {enabled && codes.length > 0 && <button type="button" className={styles.secondaryButton} onClick={() => { if (!printCodes(hotelName, codes)) setError('Allow pop-ups for this site to print the codes.') }}><Printer size={16} /> Print all</button>}
      </div>
      <label className={styles.roomQrSwitch}>
        <input type="checkbox" role="switch" checked={enabled === true} disabled={enabled === null || busy} onChange={(event) => changeEnabled(event.target.checked)} />
        QR ordering is {enabled === null ? '…' : enabled ? 'ON' : 'OFF'}
      </label>
      {!client && <p className={styles.mutedNote}>QR ordering needs a database connection.</p>}
      {error && <p className={styles.menuFormError} role="alert">{error}</p>}
      {enabled === false && <p className={styles.mutedNote}>Guests cannot order by QR code, including codes already printed. Turn it on to use room QR codes.</p>}
      {enabled && <>
      <p className={styles.mutedNote}>Place each code in its room. Guests scan it to order food; ordering works only while the room is checked in.</p>
      <p className={styles.mutedNote}>Each check-in gets a new stay PIN. Tell it to the guest; it is needed to order and is never printed on the QR card.</p>
      <label className={styles.field}>Website address guests will open
        <input type="url" value={siteUrl} onChange={(event) => { setSiteUrl(event.target.value); setCodes([]) }} placeholder="Leave empty to use this site, or enter https://your-domain.com" />
      </label>
      <button type="button" className={styles.primaryButton} disabled={busy || !rooms.length} onClick={() => void run(loadCodes)}><QrCode size={16} /> {busy ? 'Preparing…' : 'Show QR codes & PINs'}</button>
      {codes.some((code) => /\/\/(localhost|127\.0\.0\.1)/.test(code.url)) && <p className={styles.menuFormError} role="status">These codes point to this computer and will not open on a guest&apos;s phone. Enter your website address above before printing.</p>}
      {codes.length > 0 && (
        <div className={styles.roomQrGrid}>
          {codes.map((code) => (
            <figure key={code.roomId}>
              {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
              <img src={code.image} alt={`QR code for Room ${code.roomNumber}`} />
              <figcaption>Room {code.roomNumber}</figcaption>
              {pins[code.roomId] ? (
                <>
                  <span>Stay PIN <strong className={styles.roomQrPin}>{pins[code.roomId].pin}</strong></span>
                  {pins[code.roomId].locked && <span className={styles.menuFormError} role="status">Locked after wrong tries</span>}
                  <button type="button" className={styles.softButton} disabled={busy} onClick={() => replacePin(code.roomNumber, pins[code.roomId])}><KeyRound size={14} /> New PIN</button>
                </>
              ) : <span>PIN appears after check-in</span>}
              <a href={code.url} target="_blank" rel="noreferrer">Open order page</a>
              <button type="button" className={styles.softButton} disabled={busy} onClick={() => replaceCode(code)}><RefreshCw size={14} /> New code</button>
            </figure>
          ))}
        </div>
      )}
      </>}
    </section>
  )
}
