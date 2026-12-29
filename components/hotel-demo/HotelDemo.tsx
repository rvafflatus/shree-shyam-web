'use client'

import Link from 'next/link'
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  BedDouble,
  BellRing,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CreditCard,
  Download,
  FileText,
  Hotel,
  IndianRupee,
  Languages,
  LockKeyhole,
  LogOut,
  Menu,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@/utils/supabase/client'
import {
  createId,
  createOwnerSeedData,
  createSeedData,
  DEMO_PROPERTY_ID,
  DEMO_PROPERTY_NAME,
  localDate,
  TABLES,
  type HotelDemoData,
  type HotelFoodOrder,
  type HotelMenuItem,
  type HotelPayment,
  type HotelReservation,
  type HotelRoom,
  type HotelTable,
  type OrderItem,
  type OrderStatus,
  type PaymentMode,
  type ReservationStatus,
  type RoomCategory,
} from './data'
import { hotelLanguages, hotelText, isHotelLanguage, type HotelLanguage, type HotelText } from './languages'
import { fetchHotelRows } from './hotel-rows'
import { paymentReservationId, roomPaymentHistory, sortPaymentHistory } from './payment-history'
import { emptyMenuDraft, makeMenuItem, menuDraftFromItem, persistMenuItem, type MenuDraft } from './menu-management'
import { formatIndiaPaymentTime, formatIndiaReportDate, formatIndiaReportTime, indiaDateKey } from './report-time'
import { bookingReportCsv, buildBookingReport, emptyReportFilters, type ReportFilters } from './reports'
import RoomQrCodes from './RoomQrCodes'
import styles from './HotelDemo.module.css'

type TabId = 'frontdesk' | 'assistant' | 'guest' | 'channels' | 'reports'
type ChatMessage = { id: string; from: 'staff' | 'assistant'; text: string; time: string }
type CheckInValues = {
  guestName: string
  phone: string
  idType: string
  idNumber: string
  adults: number
  children: number
  nights: number
  rate: number
  advance: number
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0)

const formatReportCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount)

const formatTime = (date = new Date()) =>
  date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })

const bookingNights = (checkIn: string, checkOut: string) => {
  const start = new Date(`${checkIn}T00:00:00`)
  const end = new Date(`${checkOut}T00:00:00`)
  return Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000))
}

const addBookingDays = (date: string, days: number) => {
  const result = new Date(`${date}T00:00:00`)
  result.setDate(result.getDate() + days)
  return `${result.getFullYear()}-${String(result.getMonth() + 1).padStart(2, '0')}-${String(result.getDate()).padStart(2, '0')}`
}

const formatBookingDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function overlapsDateRange(start: string, end: string, otherStart: string, otherEnd: string) {
  return start < otherEnd && otherStart < end
}

function hasReservationConflict(
  reservations: HotelReservation[],
  roomId: string,
  checkIn: string,
  checkOut: string,
  ignoreReservationId?: string,
) {
  return reservations.some((reservation) =>
    reservation.room_id === roomId &&
    reservation.id !== ignoreReservationId &&
    (reservation.status === 'confirmed' || reservation.status === 'checked_in') &&
    overlapsDateRange(checkIn, checkOut, reservation.check_in, reservation.check_out),
  )
}

function isRoomAvailableForDates(room: HotelRoom, reservations: HotelReservation[], checkIn: string, checkOut: string) {
  if (!checkIn || !checkOut || checkOut <= checkIn || room.housekeeping_status !== 'clean' || room.status === 'dirty') {
    return false
  }
  if (hasReservationConflict(reservations, room.id, checkIn, checkOut)) return false

  if (
    (room.status === 'occupied' || room.status === 'payment_pending') &&
    room.current_guest_name &&
    (!room.check_out_date || checkIn < room.check_out_date)
  ) {
    return false
  }

  if (
    room.status === 'reserved' &&
    room.check_in_date &&
    room.check_out_date &&
    overlapsDateRange(checkIn, checkOut, room.check_in_date, room.check_out_date)
  ) {
    return false
  }

  return true
}

function getUpcomingReservation(reservations: HotelReservation[], roomId: string, fromDate = localDate()) {
  return reservations
    .filter((reservation) =>
      reservation.room_id === roomId &&
      reservation.status === 'confirmed' &&
      reservation.check_out > fromDate,
    )
    .sort((a, b) => a.check_in.localeCompare(b.check_in))[0]
}

function isRoomOccupied(room: HotelRoom) {
  return Boolean(room.current_guest_name) && (room.status === 'occupied' || room.status === 'payment_pending')
}

function getRoomStatusLabel(status: HotelRoom['status'], language: HotelLanguage) {
  const labels: Record<HotelRoom['status'], HotelText> = {
    vacant: 'vacant',
    occupied: 'occupied',
    reserved: 'reserved',
    dirty: 'housekeeping',
    payment_pending: 'paymentPending',
  }
  return hotelText(language, labels[status])
}

function getErrorDescription(error: unknown, fallback: string) {
  if (error instanceof Error) return error.message
  if (typeof error !== 'object' || error === null || !('message' in error) || typeof error.message !== 'string') {
    return fallback
  }

  const context = [
    'code' in error && typeof error.code === 'string' ? `Code: ${error.code}` : '',
    'details' in error && typeof error.details === 'string' ? error.details : '',
    'hint' in error && typeof error.hint === 'string' ? `Hint: ${error.hint}` : '',
  ].filter(Boolean)

  return [error.message, ...context].join(' · ')
}

// Lets the background refresh discard results that overlap a save from this screen.
function createWriteTracker() {
  let active = 0
  let version = 0
  return {
    begin() { active += 1; version += 1 },
    end() { active -= 1; version += 1 },
    isSaving: () => active > 0,
    version: () => version,
  }
}

function generateChime() {
  try {
    const AudioContextConstructor = window.AudioContext
    const context = new AudioContextConstructor()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(880, context.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(1320, context.currentTime + 0.18)
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.36)
    oscillator.onended = () => void context.close()
  } catch {
    // Audio is optional; the visual alert remains the primary notification.
  }
}

const initialMessages: ChatMessage[] = [
  {
    id: 'welcome',
    from: 'assistant',
    text: 'नमस्ते! मैं आपके होटल का लाइव डेटा देख सकती हूँ। आज की bookings, dues या खाली rooms पूछें।',
    time: formatTime(),
  },
]

const tabs: Array<{ id: TabId; label: HotelText; icon: typeof Hotel }> = [
  { id: 'frontdesk', label: 'frontDesk', icon: BedDouble },
  { id: 'assistant', label: 'assistant', icon: MessageCircle },
  { id: 'guest', label: 'guest', icon: QrCode },
  { id: 'channels', label: 'channels', icon: RefreshCw },
  { id: 'reports', label: 'reports', icon: IndianRupee },
]

const otaNames = ['MakeMyTrip', 'Goibibo', 'Booking.com', 'Airbnb', 'Agoda', 'Expedia', 'Cleartrip', 'EaseMyTrip']
const subscribeToNothing = () => () => {}
const languageStorageKey = 'hotel-dashboard-language'
const languageChangeEvent = 'hotel-dashboard-language-change'
const subscribeToLanguage = (callback: () => void) => {
  window.addEventListener('storage', callback)
  window.addEventListener(languageChangeEvent, callback)
  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(languageChangeEvent, callback)
  }
}
const getLanguageSnapshot = (): HotelLanguage => {
  try {
    const saved = localStorage.getItem(languageStorageKey)
    return isHotelLanguage(saved) ? saved : 'en'
  } catch (error) {
    console.error('Unable to read the hotel dashboard language preference.', error)
    return 'en'
  }
}
const getDefaultLanguage = (): HotelLanguage => 'en'
const subscribeToDemoSession = (callback: () => void) => {
  window.addEventListener('hotel-demo-session-change', callback)
  return () => window.removeEventListener('hotel-demo-session-change', callback)
}
const isDemoUnlocked = () => typeof window !== 'undefined' && sessionStorage.getItem('hotel-demo-unlocked') === 'true'
const unlockDemoSession = () => {
  sessionStorage.setItem('hotel-demo-unlocked', 'true')
  window.dispatchEvent(new Event('hotel-demo-session-change'))
}
const lockDemoSession = () => {
  sessionStorage.removeItem('hotel-demo-unlocked')
  window.dispatchEvent(new Event('hotel-demo-session-change'))
}

function isStoredDemoData(value: unknown): value is HotelDemoData {
  return Boolean(
    value &&
      typeof value === 'object' &&
      'rooms' in value &&
      Array.isArray(value.rooms) &&
      'reservations' in value &&
      Array.isArray(value.reservations) &&
      'menuItems' in value &&
      Array.isArray(value.menuItems) &&
      'orders' in value &&
      Array.isArray(value.orders) &&
      'payments' in value &&
      Array.isArray(value.payments),
  )
}

function RoomDrawer({
  room,
  reservations,
  orders,
  payments,
  language,
  onClose,
  onCheckIn,
  onPayment,
  onService,
  onCheckout,
  onClean,
}: {
  room: HotelRoom
  reservations: HotelReservation[]
  orders: HotelFoodOrder[]
  payments: HotelPayment[]
  language: HotelLanguage
  onClose: () => void
  onCheckIn: (room: HotelRoom, values: CheckInValues) => void
  onPayment: (room: HotelRoom, amount: number, mode: PaymentMode, reservationId?: string | null) => void
  onService: (room: HotelRoom, label: string, amount: number) => void
  onCheckout: (room: HotelRoom) => void
  onClean: (room: HotelRoom) => void
}) {
  const t = (key: HotelText) => hotelText(language, key)
  const today = localDate()
  const currentBooking = reservations.find(
    (reservation) =>
      reservation.room_id === room.id &&
      (reservation.status === 'checked_in' ||
        (reservation.status === 'confirmed' && reservation.check_in <= today && reservation.check_out > today)),
  )
  const upcomingBooking = getUpcomingReservation(reservations, room.id, today)
  const [guestName, setGuestName] = useState(currentBooking?.guest_name ?? room.current_guest_name ?? '')
  const [phone, setPhone] = useState(currentBooking?.guest_phone ?? room.current_guest_phone ?? '')
  const [idType, setIdType] = useState('Aadhaar')
  const [idNumber, setIdNumber] = useState('')
  const [adults, setAdults] = useState(currentBooking?.adult_count ?? 2)
  const [children, setChildren] = useState(currentBooking?.child_count ?? 0)
  const [nights, setNights] = useState(
    currentBooking
      ? bookingNights(currentBooking.check_in, currentBooking.check_out)
      : 1,
  )
  const [rate, setRate] = useState(room.base_rate)
  const [advance, setAdvance] = useState(0)
  const [paymentAmount, setPaymentAmount] = useState(room.pending_amount)
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI')
  const [previousPaymentTarget, setPreviousPaymentTarget] = useState('')
  const [serviceLabel, setServiceLabel] = useState('Laundry service')
  const [serviceAmount, setServiceAmount] = useState(350)
  const roomOrders = orders.filter((order) =>
    order.room_id === room.id &&
    (!order.reservation_id || order.reservation_id === currentBooking?.id),
  )
  const activeOrders = roomOrders.reduce((sum, order) => sum + order.total_amount, 0)
  const bookingAmount = rate * nights
  const roomGstRate = rate > 7500 ? 0.18 : 0.12
  const roomGst = bookingAmount * roomGstRate
  const foodSubtotal = roomOrders
    .filter((order) => order.status !== 'Service')
    .reduce((sum, order) => sum + order.subtotal, 0)
  const foodTax = roomOrders
    .filter((order) => order.status !== 'Service')
    .reduce((sum, order) => sum + order.gst_amount, 0)
  const serviceTotal = roomOrders
    .filter((order) => order.status === 'Service')
    .reduce((sum, order) => sum + order.total_amount, 0)
  const paymentHistory = roomPaymentHistory(payments, room.id, currentBooking?.id)
  const roomPayments = paymentHistory.linked.reduce((sum, payment) => sum + Number(payment.amount), 0)
  const isOccupied = isRoomOccupied(room)
  function submitCheckIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onCheckIn(room, { guestName, phone, idType, idNumber, adults, children, nights, rate, advance })
  }

  return (
    <div className={styles.overlay} role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="room-drawer-heading">
        <div className={styles.drawerTop}>
          <div>
            <p className={styles.eyebrow}>{t('room')} {room.room_number} · {t('floor')} {room.floor}</p>
            <h2 id="room-drawer-heading">{room.category}</h2>
            <span className={`${styles.statusPill} ${styles[`status_${room.status}`]}`}>
              {getRoomStatusLabel(room.status, language)}
            </span>
          </div>
          <button type="button" className={styles.iconButton} onClick={onClose} aria-label={t('closeRoom')}><X size={19} /></button>
        </div>

        {isOccupied ? (
          <div className={styles.drawerBody}>
            <section className={styles.guestSummary}>
              <div className={styles.avatar}>{(room.current_guest_name ?? 'G').slice(0, 1)}</div>
              <div className={styles.guestIdentity}>
                <strong>{room.current_guest_name ?? 'Guest in house'}</strong>
                <span>{room.current_guest_phone ?? 'Phone not added'} · {room.check_out_date ? `Check-out ${room.check_out_date}` : 'Stay in progress'}</span>
              </div>
              <Users size={18} />
            </section>

            <section className={styles.folioCard}>
              <div className={styles.sectionTitle}><FileText size={17} /><h3>{t('roomFolio')}</h3></div>
              <div className={styles.folioLine}><span>Room tariff ({nights} night{nights > 1 ? 's' : ''})</span><strong>{formatCurrency(bookingAmount)}</strong></div>
              <div className={styles.folioLine}><span>Room GST ({Math.round(roomGstRate * 100)}%)</span><span>{formatCurrency(roomGst)}</span></div>
              <div className={styles.folioLine}><span>{t('foodDining')}</span><span>{formatCurrency(foodSubtotal)}</span></div>
              <div className={styles.folioLine}><span>Food GST (5%)</span><span>{formatCurrency(foodTax)}</span></div>
              <div className={styles.folioLine}><span>{t('extraServices')}</span><span>{formatCurrency(serviceTotal)}</span></div>
              <div className={styles.folioLine}><span>{t('paymentsReceived')} (linked)</span><span className={styles.positive}>− {formatCurrency(roomPayments)}</span></div>
              <div className={`${styles.folioLine} ${styles.folioTotal}`}><strong>{t('balanceDue')}</strong><strong>{formatCurrency(room.pending_amount)}</strong></div>
              <p className={styles.mutedNote}>Room GST slab: 12% up to ₹7,500/night, 18% above. Food GST shown separately.</p>
            </section>

            <section className={styles.formCard} aria-label="Payment history">
              <div className={styles.sectionTitle}><IndianRupee size={17} /><h3>Payment history · {paymentHistory.linked.length}</h3></div>
              <p className={styles.mutedNote}>Individual payments linked to this booking, including any recorded advance.</p>
              <PaymentHistoryList payments={paymentHistory.linked} />
              {currentBooking && Math.abs(Number(currentBooking.paid_amount) - roomPayments) >= 0.01 && <p className={styles.paymentHistoryWarning}>The booking&apos;s paid amount does not match these linked payments. Check the records before relying on this total.</p>}
              {paymentHistory.unlinked.length > 0 && <details className={styles.paymentHistoryDetails}><summary>Other room payments without a booking link · {paymentHistory.unlinked.length}</summary><p>These may belong to another stay and are not included above.</p><PaymentHistoryList payments={paymentHistory.unlinked} /></details>}
            </section>

            <section className={styles.formCard}>
              <div className={styles.sectionTitle}><IndianRupee size={17} /><h3>{t('recordPayment')}</h3></div>
              <p className={styles.mutedNote}>Enter a partial amount or the full balance. Each payment is recorded separately.</p>
              <div className={styles.inlineFields}>
                <label className={styles.field}>{t('amount')}<input type="number" min="1" value={paymentAmount} onChange={(event) => setPaymentAmount(Number(event.target.value))} /></label>
                <label className={styles.field}>{t('paymentMode')}<select value={paymentMode} onChange={(event) => setPaymentMode(event.target.value as PaymentMode)}><option>UPI</option><option>Cash</option><option>Card</option></select></label>
              </div>
              {paymentMode === 'UPI' && <div className={styles.qrPayment}><QrCode size={36} /><span><b>Demo UPI QR</b><small>Scan experience preview · no real payment</small></span><span className={styles.qrCodePattern}>▦</span></div>}
              <button type="button" className={styles.primaryButton} onClick={() => onPayment(room, paymentAmount, paymentMode)} disabled={paymentAmount <= 0}>
                <IndianRupee size={16} /> {t('recordPayment')} · {paymentMode}
              </button>
            </section>

            <section className={styles.formCard}>
              <div className={styles.sectionTitle}><Plus size={17} /><h3>{t('addService')}</h3></div>
              <div className={styles.inlineFields}>
                <label className={styles.field}>{t('description')}<input value={serviceLabel} onChange={(event) => setServiceLabel(event.target.value)} /></label>
                <label className={styles.field}>{t('amount')}<input type="number" min="1" value={serviceAmount} onChange={(event) => setServiceAmount(Number(event.target.value))} /></label>
              </div>
              <button type="button" className={styles.secondaryButton} onClick={() => onService(room, serviceLabel, serviceAmount)}><Plus size={16} /> {t('addRoomBill')}</button>
            </section>

            <section className={styles.formCard}>
              <div className={styles.sectionTitle}><UtensilsCrossed size={17} /><h3>{t('roomOrders')}</h3></div>
              {roomOrders.length ? roomOrders.map((order) => (
                <div className={styles.orderRow} key={order.id}>
                  <span>{order.items_json.map((item) => `${item.quantity}× ${item.name}`).join(', ')}</span>
                  <strong>{formatCurrency(order.total_amount)}</strong>
                </div>
              )) : <p className={styles.mutedNote}>{t('noFoodOrders')}</p>}
              <span className={styles.visuallyHidden}>{formatCurrency(activeOrders)}</span>
            </section>

            <div className={styles.drawerActions}>
              <button type="button" className={styles.secondaryButton} onClick={() => onCheckout(room)}>{t('checkoutInvoice')}</button>
            </div>
          </div>
        ) : room.status === 'dirty' ? (
          <div className={styles.emptyDrawer}>
            <span className={styles.cleanIcon}>✦</span>
            <h3>{t('housekeepingProgress')}</h3>
            <p>Room {room.room_number} can be released to the front desk once it is cleaned.</p>
            <button type="button" className={styles.primaryButton} onClick={() => onClean(room)}><Check size={17} /> {t('markClean')}</button>
          </div>
        ) : room.status === 'payment_pending' ? (
          <div className={styles.emptyDrawer}>
            <span className={styles.cleanIcon}><IndianRupee size={21} /></span>
            <h3>{t('previousBalance')}</h3>
            <p>Room is clear for housekeeping, but {formatCurrency(room.pending_amount)} is still due from the previous stay.</p>
            <label className={styles.field}>{t('paymentAmount')}<input type="number" min="1" max={room.pending_amount} value={paymentAmount} onChange={(event) => setPaymentAmount(Number(event.target.value))} /></label>
            <label className={styles.field}>{t('paymentMode')}<select value={paymentMode} onChange={(event) => setPaymentMode(event.target.value as PaymentMode)}><option>UPI</option><option>Cash</option><option>Card</option></select></label>
            <label className={styles.field}>Link payment to booking<select value={previousPaymentTarget} onChange={(event) => setPreviousPaymentTarget(event.target.value)}><option value="">Select a booking</option>{reservations.filter((booking) => booking.room_id === room.id && booking.status === 'checked_out').map((booking) => <option key={booking.id} value={booking.id}>{booking.booking_code} · {booking.guest_name} · {formatBookingDate(booking.check_in)}</option>)}<option value="unlinked">No known booking (unlinked)</option></select></label>
            <p className={styles.paymentHistoryWarning}>Confirm that the room balance belongs to the selected booking. Unlinked payments cannot be assigned to a guest automatically.</p>
            <button type="button" className={styles.primaryButton} disabled={!previousPaymentTarget} onClick={() => onPayment(room, paymentAmount, paymentMode, previousPaymentTarget === 'unlinked' ? null : previousPaymentTarget)}><IndianRupee size={16} /> {t('settleBalance')}</button>
            {paymentHistory.unlinked.length > 0 && <details className={styles.paymentHistoryDetails}><summary>Unlinked room payments · {paymentHistory.unlinked.length}</summary><p>These records cannot be assigned to a guest automatically.</p><PaymentHistoryList payments={paymentHistory.unlinked} /></details>}
          </div>
        ) : (
          <form className={styles.drawerBody} onSubmit={submitCheckIn}>
            <div className={styles.infoBanner}><ShieldCheck size={17} /><span>Demo only: use sample guest details, not real identity numbers.</span></div>
            {currentBooking && (
              <div className={styles.reservationBanner}><CalendarDays size={17} /><span>{t('reservation')} {currentBooking.booking_code} · {currentBooking.source} · {formatBookingDate(currentBooking.check_in)} – {formatBookingDate(currentBooking.check_out)}</span></div>
            )}
            {!currentBooking && upcomingBooking && (
              <div className={styles.reservationBanner}><CalendarDays size={17} /><span>{t('upcoming')} · {upcomingBooking.guest_name} · {formatBookingDate(upcomingBooking.check_in)} – {formatBookingDate(upcomingBooking.check_out)}</span></div>
            )}
            <div className={styles.sectionTitle}><Users size={17} /><h3>{t(currentBooking ? 'reservationCheckin' : 'walkIn')}</h3></div>
            <label className={styles.field}>{t('guestName')}<input required value={guestName} onChange={(event) => setGuestName(event.target.value)} placeholder="e.g. Ananya Mehta" /></label>
            <label className={styles.field}>{t('phoneNumber')}<input required inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98xxx xxxxx" /></label>
            <div className={styles.inlineFields}>
              <label className={styles.field}>{t('idProof')}<select value={idType} onChange={(event) => setIdType(event.target.value)}><option>Aadhaar</option><option>Passport</option><option>Driving Licence</option></select></label>
              <label className={styles.field}>{t('idNumber')}<input value={idNumber} onChange={(event) => setIdNumber(event.target.value)} placeholder="Demo value only" /></label>
            </div>
            <div className={styles.inlineFields}>
              <label className={styles.field}>{t('adults')}<input type="number" min="1" max="8" value={adults} onChange={(event) => setAdults(Number(event.target.value))} /></label>
              <label className={styles.field}>{t('children')}<input type="number" min="0" max="8" value={children} onChange={(event) => setChildren(Number(event.target.value))} /></label>
            </div>
            <div className={styles.inlineFields}>
              <label className={styles.field}>{t('nights')}<input type="number" min="1" max="90" value={nights} onChange={(event) => setNights(Number(event.target.value))} /></label>
              <label className={styles.field}>{t('roomRate')}<input type="number" min="1" value={rate} onChange={(event) => setRate(Number(event.target.value))} /></label>
            </div>
            <label className={styles.field}>{t('advance')}<input type="number" min="0" value={advance} onChange={(event) => setAdvance(Number(event.target.value))} /></label>
            <div className={styles.totalPreview}><span>{t('estimatedTotal')}</span><strong>{formatCurrency(bookingAmount + roomGst)}</strong></div>
            <button type="submit" className={styles.primaryButton}><Check size={16} /> {t('confirmCheckin')}</button>
          </form>
        )}
      </aside>
    </div>
  )
}

export default function HotelDemo({ propertyId: workspacePropertyId }: { propertyId?: string } = {}) {
  const router = useRouter()
  const language = useSyncExternalStore(subscribeToLanguage, getLanguageSnapshot, getDefaultLanguage)
  const [languageError, setLanguageError] = useState('')
  const isHydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  const isDemoUnlockedSession = useSyncExternalStore(subscribeToDemoSession, isDemoUnlocked, () => false)
  const isPrivateWorkspace = Boolean(workspacePropertyId)
  const isUnlocked = isPrivateWorkspace || isDemoUnlockedSession
  const propertyId = workspacePropertyId ?? DEMO_PROPERTY_ID
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState(false)
  const [activeTab, setActiveTab] = useState<TabId>('frontdesk')
  const [reportTime, setReportTime] = useState(() => new Date())
  const [reportFilters, setReportFilters] = useState<ReportFilters>(emptyReportFilters)
  const [hotelData, setHotelData] = useState<HotelDemoData>(createSeedData)
  const [dataLoaded, setDataLoaded] = useState(false)
  const [connection, setConnection] = useState<'connecting' | 'live' | 'local'>('connecting')
  const [connectionNote, setConnectionNote] = useState('')
  const [loadError, setLoadError] = useState('')
  const [pendingSaves, setPendingSaves] = useState(0)
  const [refreshError, setRefreshError] = useState('')
  const [localWrites] = useState(createWriteTracker)
  const latestOrders = useRef<HotelFoodOrder[]>([])
  const [supabaseClient, setSupabaseClient] = useState<SupabaseClient | null>(null)
  const [toast, setToast] = useState<{ id: string; message: string } | null>(null)
  const [roomDrawerId, setRoomDrawerId] = useState<string | null>(null)
  const [invoiceRoom, setInvoiceRoom] = useState<HotelRoom | null>(null)
  const [focusedChat, setFocusedChat] = useState(initialMessages)
  const [chatText, setChatText] = useState('')
  const [guestRoomId, setGuestRoomId] = useState('')
  const [guestMode, setGuestMode] = useState<'checkin' | 'dining'>('dining')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [selfCheckIn, setSelfCheckIn] = useState({ name: '', phone: '', id: '', arrival: '14:00' })
  const [reminderLogs, setReminderLogs] = useState<Array<{ room: number; phone: string; guest: string; time: string }>>([])
  const [otaAlert, setOtaAlert] = useState<HotelRoom | null>(null)
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncProgress, setSyncProgress] = useState(0)
  const [rateChange, setRateChange] = useState(8)
  const [channelRates, setChannelRates] = useState(4800)
  const [bookingForm, setBookingForm] = useState({ checkIn: localDate(1), checkOut: localDate(2), category: 'Standard' as RoomCategory, name: '', phone: '', guests: 2 })
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const t = (key: HotelText) => hotelText(language, key)
  const bookingCategories = Array.from(new Set(hotelData.rooms.map((room) => room.category)))
  const bookingCategory = bookingCategories.includes(bookingForm.category)
    ? bookingForm.category
    : bookingCategories[0] ?? ''

  const showToast = useCallback((message: string) => {
    const id = createId()
    setToast({ id, message })
    window.setTimeout(() => {
      setToast((current) => current?.id === id ? null : current)
    }, 4200)
  }, [])

  function changeLanguage(value: string) {
    if (!isHotelLanguage(value)) return
    try {
      localStorage.setItem(languageStorageKey, value)
      window.dispatchEvent(new Event(languageChangeEvent))
      setLanguageError('')
    } catch (error) {
      console.error('Unable to save the hotel dashboard language preference.', error)
      setLanguageError('Unable to save your language preference in this browser.')
    }
  }

  useEffect(() => {
    if (!isUnlocked) return
    let active = true

    async function loadDemo() {
      setDataLoaded(false)
      setLoadError('')
      try {
        if (!isPrivateWorkspace) {
          const saved = localStorage.getItem('hotel-demo-data')
          if (saved) {
            const parsed: unknown = JSON.parse(saved)
            if (isStoredDemoData(parsed) && active) setHotelData(parsed)
          }
        }

        const client = createClient()
        setSupabaseClient(client)
        const seed = isPrivateWorkspace ? createOwnerSeedData(propertyId) : createSeedData()
        const [properties, roomRows, reservationRows, menuRows, orderRows, paymentRows, reminders] = await Promise.all([
          client.from(TABLES.properties).select('*').eq('id', propertyId),
          fetchHotelRows(client, TABLES.rooms, propertyId),
          fetchHotelRows(client, TABLES.reservations, propertyId),
          fetchHotelRows(client, TABLES.menuItems, propertyId),
          fetchHotelRows(client, TABLES.orders, propertyId),
          fetchHotelRows(client, TABLES.payments, propertyId),
          client.from(TABLES.reminders).select('*').eq('property_id', propertyId),
        ])
        const failed = [properties, reminders].find((result) => result.error)
        if (failed?.error) throw new Error(failed.error.message)
        if (!active) return

        const propertyRows = properties.data ?? []
        const reminderRows = reminders.data ?? []
        async function seedTableIfEmpty(table: HotelTable, empty: boolean, rows: object[]) {
          if (!empty || rows.length === 0) return
          const { error } = await client.from(table).upsert(rows)
          if (error) throw new Error(`Unable to seed ${table}: ${error.message}`)
        }
        if (isPrivateWorkspace) {
          if (!propertyRows.length) throw new Error('Your private hotel property could not be found.')
          if (!roomRows.length) throw new Error('Your hotel setup has no rooms. Complete setup before opening management.')
        } else {
          await seedTableIfEmpty(TABLES.properties, !propertyRows.length, [seed.property])
          await seedTableIfEmpty(TABLES.rooms, !roomRows.length, seed.rooms)
          await seedTableIfEmpty(TABLES.reservations, !reservationRows.length, seed.reservations)
          await seedTableIfEmpty(TABLES.menuItems, !menuRows.length, seed.menuItems)
          await seedTableIfEmpty(TABLES.orders, !orderRows.length, seed.orders)
          await seedTableIfEmpty(TABLES.payments, !paymentRows.length, seed.payments)
        }

        setHotelData({
          property: (propertyRows[0] ?? seed.property) as HotelDemoData['property'],
          rooms: (roomRows.length ? roomRows : seed.rooms) as HotelDemoData['rooms'],
          reservations: (isPrivateWorkspace ? reservationRows : reservationRows.length ? reservationRows : seed.reservations) as HotelDemoData['reservations'],
          menuItems: (isPrivateWorkspace ? menuRows : menuRows.length ? menuRows : seed.menuItems) as HotelDemoData['menuItems'],
          orders: (isPrivateWorkspace ? orderRows : orderRows.length ? orderRows : seed.orders) as HotelDemoData['orders'],
          payments: (isPrivateWorkspace ? paymentRows : paymentRows.length ? paymentRows : seed.payments) as HotelDemoData['payments'],
          reminders: reminderRows as HotelDemoData['reminders'],
        })
        setReminderLogs((reminderRows as HotelDemoData['reminders']).map((reminder) => ({
          room: reminder.room_number,
          phone: reminder.guest_phone,
          guest: reminder.guest_name,
          time: formatTime(new Date(reminder.created_at)),
        })))
        setConnection('live')
        setConnectionNote('')
      } catch (error) {
        if (!active) return
        setSupabaseClient(null)
        setConnection('local')
        const message = error instanceof Error ? error.message : 'Supabase is not configured for this demo.'
        setConnectionNote(message)
        if (isPrivateWorkspace) {
          setLoadError(`Could not load your private resort data: ${message}`)
        } else {
          showToast('Sample hotel data is ready in browser demo mode.')
        }
      } finally {
        if (active) {
          setDataLoaded(true)
          const seed = isPrivateWorkspace ? createOwnerSeedData(propertyId) : createSeedData()
          setGuestRoomId((current) => current || seed.rooms.find(isRoomOccupied)?.id || '')
        }
      }
    }

    void loadDemo()
    return () => {
      active = false
    }
  }, [isUnlocked, isPrivateWorkspace, propertyId, showToast])

  useEffect(() => {
    if (!isUnlocked || !dataLoaded || isPrivateWorkspace) return
    try {
      localStorage.setItem('hotel-demo-data', JSON.stringify(hotelData))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Browser storage is unavailable.'
      console.error(`Unable to persist hotel demo data: ${message}`, error)
    }
  }, [hotelData, isUnlocked, dataLoaded, isPrivateWorkspace])

  useEffect(() => {
    latestOrders.current = hotelData.orders
  }, [hotelData.orders])

  // Guest QR orders are written straight to the database, so keep orders and room balances fresh.
  useEffect(() => {
    if (!isUnlocked || !dataLoaded || connection !== 'live' || !supabaseClient) return
    let active = true
    let loading = false

    async function refresh(client: SupabaseClient) {
      if (loading || localWrites.isSaving()) return
      loading = true
      const version = localWrites.version()
      try {
        const [orderRows, roomRows] = await Promise.all([
          fetchHotelRows(client, TABLES.orders, propertyId),
          fetchHotelRows(client, TABLES.rooms, propertyId),
        ])
        // Discard results that may predate a change made on this screen.
        if (!active || version !== localWrites.version() || !roomRows.length) return
        const orders = orderRows as HotelDemoData['orders']
        const known = new Set(latestOrders.current.map((order) => order.id))
        const incoming = orders.filter((order) => order.status === 'New' && !known.has(order.id))
        latestOrders.current = orders
        setHotelData((current) => ({ ...current, orders, rooms: roomRows as HotelDemoData['rooms'] }))
        setRefreshError('')
        if (incoming.length) {
          showToast(`New food order · Room ${incoming.map((order) => order.room_number).join(', ')}`)
          generateChime()
        }
      } catch (error) {
        if (active) setRefreshError(getErrorDescription(error, 'Connection problem.'))
      } finally {
        loading = false
      }
    }

    const timer = window.setInterval(() => void refresh(supabaseClient), 5_000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [isUnlocked, dataLoaded, connection, supabaseClient, propertyId, showToast, localWrites])

  useEffect(() => {
    if (!isPrivateWorkspace || pendingSaves === 0) return
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [isPrivateWorkspace, pendingSaves])

  useEffect(() => {
    if (activeTab !== 'reports') return
    const timer = window.setInterval(() => setReportTime(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [activeTab])

  const occupiedCount = hotelData.rooms.filter(isRoomOccupied).length
  const occupancyPercent = hotelData.rooms.length ? Math.round(occupiedCount / hotelData.rooms.length * 100) : 0
  const availableCount = hotelData.rooms.filter((room) =>
    isRoomAvailableForDates(room, hotelData.reservations, localDate(), addBookingDays(localDate(), 1)),
  ).length
  const todayCheckIns = hotelData.reservations.filter((reservation) => reservation.check_in === localDate() && (reservation.status === 'confirmed' || reservation.status === 'checked_in')).length
  const pendingDues = hotelData.rooms.reduce((sum, room) => sum + Number(room.pending_amount), 0)
  const todayInIndia = indiaDateKey(new Date())
  const todayRevenue = hotelData.payments
    .filter((payment) => indiaDateKey(new Date(payment.created_at)) === todayInIndia)
    .reduce((sum, payment) => sum + Number(payment.amount), 0)
  const selectedDrawerRoom = hotelData.rooms.find((room) => room.id === roomDrawerId) ?? null
  const selectedGuestRoom = hotelData.rooms.find((room) => room.id === guestRoomId) ?? hotelData.rooms.find(isRoomOccupied) ?? null
  const cartItems = hotelData.menuItems.filter((item) => cart[item.id])
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0)
  const cartTax = cartSubtotal * 0.05
  const cartTotal = cartSubtotal + cartTax

  async function saveRows(table: HotelTable, rows: object[]) {
    const client = supabaseClient
    if (!rows.length) return
    if (!client) {
      if (isPrivateWorkspace) {
        setLoadError('The cloud database is disconnected. This change was not saved; reload to restore the last saved records.')
        showToast('Database unavailable. This change was not saved.')
      }
      return
    }
    setPendingSaves((count) => count + 1)
    localWrites.begin()
    try {
      const { error } = await client.from(table).upsert(rows)
      if (error) throw error
      setConnection('live')
      setConnectionNote('')
    } catch (error) {
      setConnection('local')
      const message = getErrorDescription(error, 'Could not save this update to Supabase.')
      setConnectionNote(message)
      if (isPrivateWorkspace) {
        setLoadError(`Cloud save failed for ${table}: ${message}. This change was not saved; reload to restore the last saved records.`)
        showToast('Cloud save failed. This change was not saved.')
      } else {
        showToast('Update saved in this browser; Supabase sync needs attention.')
      }
    } finally {
      localWrites.end()
      setPendingSaves((count) => Math.max(0, count - 1))
    }
  }

  async function saveMenuItem(item: HotelMenuItem): Promise<string | null> {
    if (hotelData.menuItems.some((current) => current.id !== item.id && current.name_en === item.name_en)) {
      return 'A dish with this name already exists. Choose a different name or edit the existing dish.'
    }
    if (!supabaseClient) {
      if (isPrivateWorkspace) return 'The cloud database is disconnected. Your menu was not saved.'
      const menuItems = hotelData.menuItems.some((current) => current.id === item.id)
        ? hotelData.menuItems.map((current) => current.id === item.id ? item : current)
        : [...hotelData.menuItems, item]
      try {
        localStorage.setItem('hotel-demo-data', JSON.stringify({ ...hotelData, menuItems }))
      } catch (error) {
        return `Could not save the demo menu in this browser: ${getErrorDescription(error, 'Browser storage is unavailable.')}`
      }
    } else {
      setPendingSaves((count) => count + 1)
      try {
        await persistMenuItem(supabaseClient.from(TABLES.menuItems), item)
      } catch (error) {
        return `Could not save the menu item: ${getErrorDescription(error, 'Database error.')}`
      } finally {
        setPendingSaves((count) => Math.max(0, count - 1))
      }
    }
    setHotelData((current) => ({
      ...current,
      menuItems: current.menuItems.some((existing) => existing.id === item.id)
        ? current.menuItems.map((existing) => existing.id === item.id ? item : existing)
        : [...current.menuItems, item],
    }))
    setCart({})
    return null
  }

  async function lockDemo() {
    if (isPrivateWorkspace) {
      try {
        const client = supabaseClient ?? createClient()
        const { error } = await client.auth.signOut()
        if (error) {
          showToast(`Sign-out failed: ${error.message}`)
          return
        }
        router.replace('/resort-login')
      } catch (error) {
        showToast(error instanceof Error ? `Sign-out failed: ${error.message}` : 'Sign-out failed.')
      }
      return
    }
    lockDemoSession()
    setPin('')
  }

  const unlockDemo = useCallback((value: string) => {
    const nextPin = `${pin}${value}`.slice(0, 4)
    setPin(nextPin)
    if (nextPin.length === 4) {
      if (nextPin === '1111') {
        unlockDemoSession()
        setPinError(false)
      } else {
        setPinError(true)
        window.setTimeout(() => {
          setPin('')
          setPinError(false)
        }, 600)
      }
    }
  }, [pin])

  const processPinKey = useCallback((key: string) => {
    if (/^\d$/.test(key)) {
      unlockDemo(key)
    } else if (key === 'Backspace') {
      setPin((current) => current.slice(0, -1))
    } else if (key === 'Enter' && pin === '1111') {
      unlockDemoSession()
    }
  }, [pin, unlockDemo])

  useEffect(() => {
    if (!isHydrated || isUnlocked) return
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (/^\d$/.test(event.key) || event.key === 'Backspace' || event.key === 'Enter') {
        event.preventDefault()
        processPinKey(event.key)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isHydrated, isUnlocked, processPinKey])

  function updateRoom(room: HotelRoom) {
    setHotelData((current) => ({ ...current, rooms: current.rooms.map((item) => item.id === room.id ? room : item) }))
    void saveRows(TABLES.rooms, [room])
  }

  function handleCheckIn(room: HotelRoom, values: CheckInValues) {
    const today = localDate()
    const checkOut = addBookingDays(today, values.nights)
    const existingBooking = hotelData.reservations.find((reservation) =>
      reservation.room_id === room.id &&
      reservation.status === 'confirmed' &&
      reservation.check_in <= today &&
      reservation.check_out > today,
    )
    if (hasReservationConflict(hotelData.reservations, room.id, today, checkOut, existingBooking?.id)) {
      showToast(`Room ${room.room_number} has another reservation during those dates.`)
      return
    }
    const id = existingBooking?.id ?? createId()
    const total = values.rate * values.nights * (1 + (values.rate > 7500 ? 0.18 : 0.12))
    if (values.advance > total || values.advance < 0 || values.nights < 1 || values.rate < 1) {
      showToast('Check the stay length, room rate and advance amount.')
      return
    }
    const booking: HotelReservation = {
      ...existingBooking,
      id,
      property_id: propertyId,
      room_id: room.id,
      booking_code: existingBooking?.booking_code ?? `SS-${createId().slice(-5).toUpperCase()}`,
      source: existingBooking?.source ?? 'Walk-in',
      guest_name: values.guestName.trim(),
      guest_phone: values.phone.trim(),
      id_type: values.idType,
      id_number: values.idNumber.trim() || null,
      adult_count: values.adults,
      child_count: values.children,
      arrival_time: existingBooking?.arrival_time ?? null,
      check_in: localDate(),
      check_out: localDate(values.nights),
      total_amount: total,
      paid_amount: values.advance,
      status: 'checked_in',
      created_at: existingBooking?.created_at ?? new Date().toISOString(),
    }
    const nextRoom: HotelRoom = {
      ...room,
      status: total - values.advance > 0 ? 'payment_pending' : 'occupied',
      base_rate: values.rate,
      housekeeping_status: 'clean',
      current_guest_name: values.guestName.trim(),
      current_guest_phone: values.phone.trim(),
      check_in_date: localDate(),
      check_out_date: localDate(values.nights),
      pending_amount: Math.max(0, Math.round(total - values.advance)),
    }
    const payment: HotelPayment | null = values.advance > 0 ? {
      id: createId(),
      property_id: propertyId,
      room_id: room.id,
      reservation_id: id,
      amount: values.advance,
      payment_mode: 'UPI',
      notes: 'Check-in advance',
      created_at: new Date().toISOString(),
    } : null
    setHotelData((current) => ({
      ...current,
      rooms: current.rooms.map((item) => item.id === room.id ? nextRoom : item),
      reservations: existingBooking
        ? current.reservations.map((item) => item.id === existingBooking.id ? booking : item)
        : [...current.reservations, booking],
      payments: payment ? [...current.payments, payment] : current.payments,
    }))
    void saveRows(TABLES.rooms, [nextRoom])
    void saveRows(TABLES.reservations, [booking])
    if (payment) void saveRows(TABLES.payments, [payment])
    setRoomDrawerId(null)
    showToast(`${values.guestName} checked in · Room ${room.room_number}`)
  }

  function handlePayment(room: HotelRoom, amount: number, mode: PaymentMode, selectedReservationId?: string | null) {
    if (!Number.isFinite(amount) || amount <= 0 || amount > room.pending_amount) {
      showToast(`Enter an amount between ₹1 and the balance due (${formatCurrency(room.pending_amount)}).`)
      return
    }
    const target = paymentReservationId(hotelData.reservations, room.id, selectedReservationId)
    if (target.id === undefined) {
      showToast(target.error)
      return
    }
    const payment: HotelPayment = {
      id: createId(),
      property_id: propertyId,
      room_id: room.id,
      reservation_id: target.id,
      amount,
      payment_mode: mode,
      notes: 'Front desk payment',
      created_at: new Date().toISOString(),
    }
    const pending = Math.max(0, room.pending_amount - amount)
    const nextRoom = {
      ...room,
      pending_amount: pending,
      status: pending > 0 ? 'payment_pending' as const : room.current_guest_name ? 'occupied' as const : 'vacant' as const,
    }
    const nextBookings = hotelData.reservations.map((booking) =>
      booking.id === payment.reservation_id ? { ...booking, paid_amount: booking.paid_amount + amount } : booking,
    )
    setHotelData((current) => ({
      ...current,
      rooms: current.rooms.map((item) => item.id === room.id ? nextRoom : item),
      payments: [...current.payments, payment],
      reservations: current.reservations.map((booking) =>
        booking.id === payment.reservation_id ? { ...booking, paid_amount: booking.paid_amount + amount } : booking,
      ),
    }))
    void saveRows(TABLES.rooms, [nextRoom])
    void saveRows(TABLES.payments, [payment])
    const changedBooking = nextBookings.find((booking) => booking.id === payment.reservation_id)
    if (changedBooking) void saveRows(TABLES.reservations, [changedBooking])
    setRoomDrawerId(null)
    showToast(`${formatCurrency(amount)} payment recorded via ${mode}.`)
  }

  function handleService(room: HotelRoom, label: string, amount: number) {
    if (!label.trim() || !Number.isFinite(amount) || amount <= 0) {
      showToast('Add a service description and a valid amount.')
      return
    }
    const order: HotelFoodOrder = {
      id: createId(),
      property_id: propertyId,
      room_id: room.id,
      reservation_id: hotelData.reservations.find((booking) => booking.room_id === room.id && booking.status === 'checked_in')?.id ?? null,
      room_number: room.room_number,
      items_json: [{ name: label.trim(), quantity: 1, price: amount }],
      subtotal: amount,
      gst_amount: 0,
      total_amount: amount,
      status: 'Service',
      created_at: new Date().toISOString(),
    }
    const nextRoom = { ...room, status: 'payment_pending' as const, pending_amount: room.pending_amount + amount }
    setHotelData((current) => ({
      ...current,
      orders: [...current.orders, order],
      rooms: current.rooms.map((item) => item.id === room.id ? nextRoom : item),
    }))
    void saveRows(TABLES.orders, [order])
    void saveRows(TABLES.rooms, [nextRoom])
    setRoomDrawerId(null)
    showToast(`${label} added to Room ${room.room_number} folio.`)
  }

  function handleCheckout(room: HotelRoom) {
    const nextRoom: HotelRoom = {
      ...room,
      status: 'dirty',
      housekeeping_status: 'dirty',
      current_guest_name: null,
      current_guest_phone: null,
      check_in_date: null,
      check_out_date: null,
    }
    const nextBookings = hotelData.reservations.map((booking) =>
      booking.room_id === room.id && booking.status === 'checked_in'
        ? { ...booking, status: 'checked_out' as ReservationStatus }
        : booking,
    )
    setHotelData((current) => ({
      ...current,
      rooms: current.rooms.map((item) => item.id === room.id ? nextRoom : item),
      reservations: nextBookings,
    }))
    void saveRows(TABLES.rooms, [nextRoom])
    const checkedOut = nextBookings.filter((booking) => booking.room_id === room.id && booking.status === 'checked_out')
    if (checkedOut.length) void saveRows(TABLES.reservations, checkedOut)
    setInvoiceRoom(room)
    setRoomDrawerId(null)
    showToast(`Room ${room.room_number} checked out · invoice ready to print.`)
  }

  function handleClean(room: HotelRoom) {
    const nextRoom: HotelRoom = {
      ...room,
      status: room.pending_amount > 0 ? 'payment_pending' : 'vacant',
      housekeeping_status: 'clean',
      current_guest_name: null,
      current_guest_phone: null,
      check_in_date: null,
      check_out_date: null,
    }
    updateRoom(nextRoom)
    setRoomDrawerId(null)
    showToast(`Room ${room.room_number} is clean and available.`)
  }

  function simulateOtaBooking() {
    const checkIn = localDate(1)
    const checkOut = localDate(3)
    const room = hotelData.rooms.find((item) =>
      isRoomAvailableForDates(item, hotelData.reservations, checkIn, checkOut),
    )
    if (!room) {
      showToast(`No clean room is available for the OTA dates ${formatBookingDate(checkIn)} – ${formatBookingDate(checkOut)}.`)
      return
    }
    const names = ['Ananya Mehta', 'Vikram Joshi', 'Ishita Rao', 'Dev Malhotra']
    const guest = names[hotelData.reservations.length % names.length]
    const booking: HotelReservation = {
      id: createId(),
      property_id: propertyId,
      room_id: room.id,
      booking_code: `OTA-${createId().slice(-5).toUpperCase()}`,
      source: ['MakeMyTrip', 'Booking.com', 'Goibibo'][hotelData.reservations.length % 3],
      guest_name: guest,
      guest_phone: '98XXX 12XXX',
      id_type: null,
      id_number: null,
      adult_count: 2,
      child_count: 0,
      arrival_time: null,
      check_in: checkIn,
      check_out: checkOut,
      total_amount: room.base_rate * 2 * (room.base_rate > 7500 ? 1.18 : 1.12),
      paid_amount: 0,
      status: 'confirmed',
      created_at: new Date().toISOString(),
    }
    const bookedRoom = { ...room, status: 'reserved' as const, current_guest_name: guest, current_guest_phone: '98XXX 12XXX', check_in_date: checkIn, check_out_date: checkOut }
    setHotelData((current) => ({
      ...current,
      reservations: [...current.reservations, booking],
    }))
    void saveRows(TABLES.reservations, [booking])
    setOtaAlert(bookedRoom)
    generateChime()
    window.setTimeout(() => setOtaAlert((current) => current?.id === bookedRoom.id ? null : current), 6500)
  }

  function resetDemo() {
    if (isPrivateWorkspace) return
    const seed = createSeedData()
    setHotelData(seed)
    setCart({})
    setReminderLogs([])
    setFocusedChat(initialMessages)
    setOtaAlert(null)
    setInvoiceRoom(null)
    setRoomDrawerId(null)
    const client = supabaseClient
    if (client) {
      localWrites.begin()
      void (async () => {
        for (const table of [TABLES.reminders, TABLES.payments, TABLES.orders, TABLES.reservations, TABLES.rooms, TABLES.menuItems]) {
          const { error } = await client.from(table).delete().eq('property_id', propertyId)
          if (error) throw new Error(`Could not reset ${table}: ${error.message}`)
        }
        const writes = [
          client.from(TABLES.properties).upsert(seed.property),
          client.from(TABLES.rooms).upsert(seed.rooms),
          client.from(TABLES.reservations).upsert(seed.reservations),
          client.from(TABLES.menuItems).upsert(seed.menuItems),
          client.from(TABLES.orders).upsert(seed.orders),
          client.from(TABLES.payments).upsert(seed.payments),
        ]
        const results = await Promise.all(writes)
        const failed = results.find((result) => result.error)
        if (failed?.error) throw new Error(`Could not restore the clean demo dataset: ${failed.error.message}`)
        setConnection('live')
        setConnectionNote('')
      })().catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Database reset failed.'
        setConnection('local')
        setConnectionNote(message)
        showToast(`Local sample restored, but Supabase reset failed: ${message}`)
      }).finally(() => localWrites.end())
    }
    showToast('Clean Shree Shyam sample data restored.')
  }

  function submitGuestOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedGuestRoom || cartItems.length === 0) {
      showToast('Choose a dish before placing the order.')
      return
    }
    const items: OrderItem[] = cartItems.map((item) => ({ name: item.name_en, quantity: cart[item.id], price: item.price }))
    const order: HotelFoodOrder = {
      id: createId(),
      property_id: propertyId,
      room_id: selectedGuestRoom.id,
      reservation_id: hotelData.reservations.find((booking) => booking.room_id === selectedGuestRoom.id && booking.status === 'checked_in')?.id ?? null,
      room_number: selectedGuestRoom.room_number,
      items_json: items,
      subtotal: cartSubtotal,
      gst_amount: cartTax,
      total_amount: cartTotal,
      status: 'New',
      created_at: new Date().toISOString(),
    }
    const nextRoom = {
      ...selectedGuestRoom,
      status: 'payment_pending' as const,
      pending_amount: selectedGuestRoom.pending_amount + cartTotal,
    }
    setHotelData((current) => ({
      ...current,
      orders: [order, ...current.orders],
      rooms: current.rooms.map((room) => room.id === nextRoom.id ? nextRoom : room),
    }))
    void saveRows(TABLES.orders, [order])
    void saveRows(TABLES.rooms, [nextRoom])
    setCart({})
    setSpecialInstructions('')
    showToast(`Order sent to kitchen · Room ${nextRoom.room_number} folio +${formatCurrency(cartTotal)}`)
  }

  function updateOrderStatus(order: HotelFoodOrder, status: OrderStatus) {
    const nextOrder = { ...order, status }
    setHotelData((current) => ({ ...current, orders: current.orders.map((item) => item.id === order.id ? nextOrder : item) }))
    void saveRows(TABLES.orders, [nextOrder])
    showToast(`Room ${order.room_number} order marked ${status.toLowerCase()}.`)
  }

  function answerAssistant(event?: FormEvent<HTMLFormElement>, directQuery = chatText) {
    event?.preventDefault()
    const query = directQuery.trim()
    if (!query) return
    const normalized = query.toLowerCase()
    const asksCheckin = /check.?in|चेक.?इन|आगमन|आज.*बुक/.test(normalized)
    const asksPending = /pending|due|बाकी|भुगतान|payment/.test(normalized)
    const asksReminder = /remind|reminder|भेज|मैसेज|whatsapp|व्हाट्स/.test(normalized)
    const asksOrders = /order|kitchen|food|खाना|ऑर्डर|किचन|डिश/.test(normalized)
    const asksRevenue = /revenue|कमाई|occupancy|ऑक्यूपेंसी|कितने.*भरे|total/.test(normalized)
    const asksVacant = /vacant|available|खाली|free room/.test(normalized)
    const roomMatch = normalized.match(/(?:room|कमरा|रूम)\s*(10[1-9]|11[0-2])/)
    let reply: string

    if (asksReminder) {
      const target = roomMatch
        ? hotelData.rooms.find((room) => room.room_number === Number(roomMatch[1]))
        : hotelData.rooms.find((room) => room.pending_amount > 0)
      if (target?.current_guest_phone && target.current_guest_name) {
        const log = { room: target.room_number, phone: target.current_guest_phone, guest: target.current_guest_name, time: formatTime() }
        const reminder = {
          id: createId(),
          property_id: propertyId,
          room_id: target.id,
          room_number: target.room_number,
          guest_name: target.current_guest_name,
          guest_phone: target.current_guest_phone,
          message: `Namaste ${target.current_guest_name}, Room ${target.room_number} has a pending balance of ${formatCurrency(target.pending_amount)}. Please contact the front desk.`,
          created_at: new Date().toISOString(),
        }
        setReminderLogs((current) => [log, ...current])
        setHotelData((current) => ({ ...current, reminders: [...current.reminders, reminder] }))
        void saveRows(TABLES.reminders, [reminder])
        reply = `✅ Simulated WhatsApp reminder sent to ${target.current_guest_name} · ${target.current_guest_phone} for Room ${target.room_number}. It is logged in the demo.`
      } else {
        reply = 'इस room में active guest phone नहीं मिला। Room 102 या 104 try करें।'
      }
    } else if (asksCheckin) {
      const arrivals = hotelData.reservations.filter((booking) => booking.check_in === localDate() && booking.status !== 'cancelled')
      reply = `आज ${arrivals.length} check-in हैं${arrivals.length ? `: ${arrivals.map((booking) => `Room ${hotelData.rooms.find((room) => room.id === booking.room_id)?.room_number} · ${booking.guest_name}`).join(', ')}` : '। कोई arrival अभी नहीं है।'}`
    } else if (asksPending) {
      const dueRooms = hotelData.rooms.filter((room) => room.pending_amount > 0)
      reply = dueRooms.length
        ? `${dueRooms.length} rooms का कुल pending ${formatCurrency(dueRooms.reduce((sum, room) => sum + room.pending_amount, 0))} है: ${dueRooms.map((room) => `${room.room_number} (${formatCurrency(room.pending_amount)})`).join(', ')}.`
        : 'अभी कोई pending payment नहीं है।'
    } else if (asksOrders) {
      const activeOrders = hotelData.orders.filter((order) => order.status !== 'Delivered' && order.status !== 'Service')
      reply = activeOrders.length
        ? `Kitchen में ${activeOrders.length} active orders हैं: ${activeOrders.map((order) => `Room ${order.room_number} (${order.status}: ${order.items_json.map((item) => item.name).join(', ')})`).join('; ')}.`
        : 'Kitchen queue खाली है। कोई active food order नहीं है।'
    } else if (asksVacant) {
      const vacant = hotelData.rooms.filter((room) =>
        isRoomAvailableForDates(room, hotelData.reservations, localDate(), addBookingDays(localDate(), 1)),
      )
      reply = `आज रात ${vacant.length} clean rooms उपलब्ध हैं: ${vacant.map((room) => room.room_number).join(', ') || 'कोई नहीं'}।`
    } else if (asksRevenue) {
      const occupancy = Math.round((occupiedCount / hotelData.rooms.length) * 100)
      reply = `आज की recorded collection ${formatCurrency(todayRevenue)} है। Occupancy ${occupiedCount}/${hotelData.rooms.length} rooms (${occupancy}%).`
    } else {
      reply = `Live snapshot: ${occupiedCount} occupied, ${availableCount} clean vacant, ${formatCurrency(pendingDues)} pending. आप check-ins, dues, खाली rooms या आज की कमाई पूछ सकते हैं।`
    }

    const now = formatTime()
    setFocusedChat((current) => [
      ...current,
      { id: createId(), from: 'staff', text: query, time: now },
      { id: createId(), from: 'assistant', text: reply, time: now },
    ])
    setChatText('')
  }

  function submitSelfCheckIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedGuestRoom) return
    const nextRoom = {
      ...selectedGuestRoom,
      current_guest_name: selfCheckIn.name.trim(),
      current_guest_phone: selfCheckIn.phone.trim(),
    }
    const currentBooking = hotelData.reservations.find((booking) => booking.room_id === nextRoom.id && booking.status === 'checked_in')
    const nextBooking = currentBooking
      ? {
          ...currentBooking,
          guest_name: selfCheckIn.name.trim(),
          guest_phone: selfCheckIn.phone.trim(),
          id_number: selfCheckIn.id.trim() || currentBooking.id_number,
          arrival_time: selfCheckIn.arrival,
        }
      : null
    setHotelData((current) => ({
      ...current,
      rooms: current.rooms.map((room) => room.id === nextRoom.id ? nextRoom : room),
      reservations: nextBooking ? current.reservations.map((booking) => booking.id === nextBooking.id ? nextBooking : booking) : current.reservations,
    }))
    void saveRows(TABLES.rooms, [nextRoom])
    if (nextBooking) void saveRows(TABLES.reservations, [nextBooking])
    showToast(`Guest check-in profile updated · Room ${nextRoom.room_number} · Arrival ${selfCheckIn.arrival}`)
    setGuestMode('dining')
  }

  function bookDirectly(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!bookingForm.checkIn || !bookingForm.checkOut || bookingForm.checkOut <= bookingForm.checkIn) {
      showToast('Choose a check-out date after check-in.')
      return
    }
    if (!bookingForm.name.trim() || !bookingForm.phone.trim()) {
      showToast('Enter guest name and phone to continue.')
      return
    }
    const room = hotelData.rooms.find((item) =>
      item.category === bookingCategory &&
      isRoomAvailableForDates(item, hotelData.reservations, bookingForm.checkIn, bookingForm.checkOut),
    )
    if (!room) {
      showToast(`No clean ${bookingCategory} room is available for those dates.`)
      return
    }
    const nights = bookingNights(bookingForm.checkIn, bookingForm.checkOut)
    const total = room.base_rate * nights * (room.base_rate > 7500 ? 1.18 : 1.12)
    const booking: HotelReservation = {
      id: createId(),
      property_id: propertyId,
      room_id: room.id,
      booking_code: `DIR-${createId().slice(-5).toUpperCase()}`,
      source: 'Direct',
      guest_name: bookingForm.name.trim(),
      guest_phone: bookingForm.phone.trim(),
      id_type: null,
      id_number: null,
      adult_count: bookingForm.guests,
      child_count: 0,
      arrival_time: null,
      check_in: bookingForm.checkIn,
      check_out: bookingForm.checkOut,
      total_amount: total,
      paid_amount: 0,
      status: 'confirmed',
      created_at: new Date().toISOString(),
    }
    setHotelData((current) => ({
      ...current,
      reservations: [...current.reservations, booking],
    }))
    void saveRows(TABLES.reservations, [booking])
    setBookingForm((current) => ({ ...current, name: '', phone: '' }))
    showToast(`Direct booking ${booking.booking_code} confirmed · Room ${room.room_number} reserved for ${formatBookingDate(booking.check_in)} – ${formatBookingDate(booking.check_out)}.`)
  }

  async function syncAllChannels() {
    if (isSyncing) return
    setIsSyncing(true)
    setSyncProgress(0)
    for (const progress of [18, 38, 63, 84, 100]) {
      await new Promise((resolve) => window.setTimeout(resolve, 270))
      setSyncProgress(progress)
    }
    setChannelRates((current) => Math.round(current * (1 + rateChange / 100)))
    setIsSyncing(false)
    showToast('Demo rates and inventory preview refreshed across all 8 channels.')
  }

  function downloadNightAudit() {
    const reportDate = indiaDateKey(new Date())
    const csvRows = [
      ['Shree Shyam Heritage & Suites — Night Audit', reportDate],
      ['Room', 'Category', 'Status', 'Guest', 'Room balance'],
      ...hotelData.rooms.map((room) => [String(room.room_number), room.category, room.status, room.current_guest_name ?? '', String(room.pending_amount)]),
      [],
      ['Payments', 'Mode', 'Amount', 'Created at (IST)'],
      ...hotelData.payments.map((payment) => [payment.notes ?? 'Guest payment', payment.payment_mode, String(payment.amount), formatIndiaPaymentTime(new Date(payment.created_at))]),
    ]
    const csv = csvRows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    link.download = `shree-shyam-night-audit-${reportDate}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    showToast('Day-end night audit downloaded as CSV.')
  }

  function downloadFilteredReport() {
    if (reportFilters.startDate && reportFilters.endDate && reportFilters.startDate > reportFilters.endDate) {
      showToast('Choose an end date on or after the start date.')
      return
    }
    const report = buildBookingReport(hotelData, reportFilters)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([bookingReportCsv(report.rows)], { type: 'text/csv;charset=utf-8' }))
    link.download = `hotel-booking-report-${indiaDateKey(new Date())}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    showToast('Filtered booking report downloaded as CSV.')
  }

  function renderPinGate() {
    return (
      <main className={styles.pinScreen}>
        <div className={styles.pinBackdrop} />
        <div className={styles.pinCard}>
          <div className={styles.hotelMark}><Hotel size={25} /></div>
          <p className={styles.eyebrow}>SHREE SHYAM · HOTEL PMS</p>
          <h1>Hotel management,<br />made simpler</h1>
          <p className={styles.pinDescription}>A calmer front desk starts here. Enter your demo PIN to explore.</p>
          <div className={`${styles.pinDots} ${pinError ? styles.shake : ''}`} aria-label={`${pin.length} of 4 digits entered`}>
            {[0, 1, 2, 3].map((index) => <span key={index} className={pin.length > index ? styles.pinDotFilled : ''} />)}
          </div>
          <input
            className={styles.pinInput}
            aria-label="Four digit demo PIN"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            value={pin}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, '').slice(0, 4)
              setPin(digits)
              if (digits.length === 4) {
                if (digits === '1111') {
                unlockDemoSession()
                  setPinError(false)
                } else {
                  setPinError(true)
                  window.setTimeout(() => { setPin(''); setPinError(false) }, 600)
                }
              }
            }}
          />
          <div className={styles.keypad}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'].map((key) => (
              <button key={key} type="button" onClick={() => key === 'clear' ? setPin('') : key === 'back' ? setPin((current) => current.slice(0, -1)) : unlockDemo(key)} aria-label={key === 'back' ? 'Delete last digit' : key === 'clear' ? 'Clear PIN' : `Enter ${key}`}>
                {key === 'back' ? '⌫' : key === 'clear' ? 'C' : key}
              </button>
            ))}
          </div>
          {pinError && <p className={styles.pinError} role="alert">गलत PIN · फिर से कोशिश करें</p>}
          <p className={styles.pinHint}><LockKeyhole size={13} /> Demo PIN <strong>1111</strong> · this lock is for presentation only</p>
          <nav aria-label="More Shree Shyam pages" className={styles.pinNavigation}>
            <Link href="/">Shree Shyam home</Link>
            <a href="/resort-demo">Resort demo</a>
            <a href="/travel-demo">Travel demo</a>
            <a href="/shree-shyam-goshala">Goshala</a>
          </nav>
        </div>
      </main>
    )
  }

  function renderFrontDesk() {
    const statusCounts = hotelData.rooms.reduce<Record<string, number>>((counts, room) => {
      counts[room.status] = (counts[room.status] ?? 0) + 1
      return counts
    }, {})
    const upcomingReservedRoomIds = new Set(
      hotelData.reservations
        .filter((reservation) => reservation.status === 'confirmed' && reservation.check_out > localDate())
        .map((reservation) => reservation.room_id),
    )
    statusCounts.reserved = upcomingReservedRoomIds.size
    return (
      <div className={styles.tabContent}>
        <section className={styles.welcomePanel}>
          <div className={styles.welcomeCopy}>
            <span className={styles.welcomeKicker}><Sparkles size={14} /> {t('welcomeKicker')}</span>
            <h1>{t('welcome')} <span>{hotelData.property.name}</span></h1>
            <p>{t('welcomeDescription')}</p>
            <div className={styles.welcomeToday}><CalendarDays size={15} /><span>{new Date().toLocaleDateString(`${language}-IN`, { weekday: 'long', day: 'numeric', month: 'long' })} · {hotelData.property.city}</span></div>
          </div>
          <div className={styles.welcomeMetric}>
            <div className={styles.welcomeMetricHeading}><span>{t('occupancy')}</span><BedDouble size={18} /></div>
            <strong>{occupancyPercent}<small>%</small></strong>
            <span>{occupiedCount} / {hotelData.rooms.length} {t('occupiedRooms')}</span>
            <div className={styles.welcomeProgress} role="progressbar" aria-label={t('occupancy')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={occupancyPercent}><span style={{ width: `${occupancyPercent}%` }} /></div>
          </div>
          <div className={styles.welcomeOrnament} aria-hidden="true">श्री</div>
        </section>
        <section className={styles.kpiGrid} aria-label="Hotel performance indicators">
          <KpiCard icon={<BedDouble />} label={t('totalRooms')} value={hotelData.rooms.length} detail={t('inventory')} tone="blue" />
          <KpiCard icon={<Users />} label={t('occupied')} value={occupiedCount} detail={`${occupancyPercent}% ${t('occupancy')}`} tone="violet" />
          <KpiCard icon={<CheckCircle2 />} label={t('available')} value={availableCount} detail={t('cleanReady')} tone="green" />
          <KpiCard icon={<CalendarDays />} label={t('checkIns')} value={todayCheckIns} detail={t('expectedArrivals')} tone="amber" />
          <KpiCard icon={<IndianRupee />} label={t('pendingDues')} value={formatCurrency(pendingDues)} detail={t('activeRooms')} tone="rose" />
          <KpiCard icon={<ArrowUpRight />} label={t('revenue')} value={formatCurrency(todayRevenue)} detail={t('recordedPayments')} tone="teal" />
        </section>

        <div className={styles.frontDeskGrid}>
          <section className={styles.surfaceCard}>
            <div className={styles.surfaceHeader}>
              <div><p className={styles.eyebrow}>{t('liveInventory')}</p><h2>{t('roomBoard')}</h2></div>
              <button className={styles.softButton} type="button" onClick={simulateOtaBooking}><BellRing size={16} /> {t('simulateOta')}</button>
            </div>
            <div className={styles.roomLegend}>
              {(['vacant', 'occupied', 'reserved', 'dirty', 'payment_pending'] as const).map((status) => (
                <span key={status}><i className={`${styles.legendDot} ${styles[`dot_${status}`]}`} />{getRoomStatusLabel(status, language)}</span>
              ))}
            </div>
            <div className={styles.roomGrid}>
            {hotelData.rooms.map((room) => {
              const upcomingBooking = getUpcomingReservation(hotelData.reservations, room.id)
              const displayStatus = room.status === 'reserved' &&
                upcomingBooking &&
                upcomingBooking.check_in > localDate() &&
                !isRoomOccupied(room)
                ? 'vacant'
                : room.status
              const guestLabel = isRoomOccupied(room)
                ? room.current_guest_name
                : upcomingBooking
                  ? `${upcomingBooking.guest_name} · ${formatBookingDate(upcomingBooking.check_in)} – ${formatBookingDate(upcomingBooking.check_out)}`
                  : room.status === 'reserved'
                    ? t('upcomingGuest')
                    : t('readyWelcome')
              return (
                <button key={room.id} type="button" className={`${styles.roomTile} ${styles[`tile_${displayStatus}`]}`} onClick={() => setRoomDrawerId(room.id)}>
                  <div className={styles.roomTileTop}><span>{t('room')}</span><span className={styles.roomNumber}>{room.room_number}</span></div>
                  <p>{room.category === 'Luxury Suite' ? 'Suite' : room.category}</p>
                  <strong>{guestLabel}</strong>
                  {upcomingBooking && !isRoomOccupied(room) && <small className={styles.roomReservationDate}>{t('booked')} {formatBookingDate(upcomingBooking.check_in)} – {formatBookingDate(upcomingBooking.check_out)}</small>}
                  <span className={`${styles.statusPill} ${styles[`status_${displayStatus}`]}`}>{getRoomStatusLabel(displayStatus, language)}</span>
                  {room.pending_amount > 0 && <span className={styles.tileDue}>{formatCurrency(room.pending_amount)} {t('due')}</span>}
                </button>
              )
            })}
            </div>
            <div className={styles.roomSummary}>
              <span><b>{statusCounts.occupied ?? 0}</b> {t('occupied')}</span>
              <span><b>{statusCounts.payment_pending ?? 0}</b> {t('paymentPending')}</span>
              <span><b>{statusCounts.reserved ?? 0}</b> {t('reserved')}</span>
              <span><b>{statusCounts.dirty ?? 0}</b> {t('housekeeping')}</span>
            </div>
          </section>
          <aside className={styles.deskAside}>
            <section className={styles.surfaceCard}>
              <div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>{t('todayAtGlance')}</p><h2>{t('todayOverview')}</h2></div><span className={styles.liveTag}><i /> LIVE</span></div>
              <div className={styles.deskStat}><span className={styles.statIconBlue}><ArrowDownRight size={17} /></span><span><b>{todayCheckIns} {t('arrivals')}</b><small>{t('todayExpected')}</small></span><ChevronRight size={16} /></div>
              <div className={styles.deskStat}><span className={styles.statIconRose}><IndianRupee size={17} /></span><span><b>{formatCurrency(pendingDues)} {t('toCollect')}</b><small>{t('roomBalances')}</small></span><ChevronRight size={16} /></div>
              <div className={styles.deskStat}><span className={styles.statIconGreen}><BedDouble size={17} /></span><span><b>{availableCount} {t('roomsReady')}</b><small>{t('guestReady')}</small></span><ChevronRight size={16} /></div>
            </section>
            <section className={styles.helpPanel}><span className={styles.helpIcon}><Sparkles size={17} /></span><div><b>{t('askAssistant')}</b><p>{t('assistantDescription')}</p><button type="button" onClick={() => setActiveTab('assistant')}>{t('tryAssistant')} <ChevronRight size={14} /></button></div></section>
            <div className={styles.safetyNote}><ShieldCheck size={16} /><span>{t(isPrivateWorkspace ? 'privateNote' : 'demoNote')}</span></div>
          </aside>
        </div>
      </div>
    )
  }

  function renderAssistant() {
    const suggestions = [
      'आज कितने check-in हैं?',
      'किन rooms का payment pending है?',
      'Room 104 को payment reminder भेजो',
      'आज की total कमाई और occupancy बताओ',
      'कौन से rooms खाली हैं?',
    ]
    return (
      <div className={styles.tabContent}>
        <SectionIntro eyebrow="HOTEL ASSISTANT DEMO" title="Ask about your hotel" subtitle="Explore a preview of your hotel data." />
        <div className={styles.assistantLayout}>
          <section className={styles.chatPhone}>
            <header className={styles.chatHeader}>
              <span className={styles.chatAvatar}><Hotel size={20} /></span>
              <span className={styles.chatHotel}><strong>Shree Shyam Hotel AI</strong><small><i /> Online · live hotel data</small></span>
              <span className={styles.chatMore}>•••</span>
            </header>
            <div className={styles.chatMessages}>
              <div className={styles.chatDate}>TODAY</div>
              {focusedChat.map((message) => (
                <div className={`${styles.chatBubbleRow} ${message.from === 'staff' ? styles.chatBubbleRight : ''}`} key={message.id}>
                  <div className={`${styles.chatBubble} ${message.from === 'staff' ? styles.chatOutgoing : styles.chatIncoming}`}>
                    {message.text}<small>{message.time} {message.from === 'staff' && '✓✓'}</small>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.suggestionArea}>
              <p>पूछकर देखें · Try asking</p>
              <div className={styles.suggestionChips}>{suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => answerAssistant(undefined, suggestion)}>{suggestion}</button>)}</div>
            </div>
            <form className={styles.chatComposer} id="hotel-ai-form" onSubmit={answerAssistant}>
              <input value={chatText} onChange={(event) => setChatText(event.target.value)} placeholder="अपना सवाल लिखें…" aria-label="Ask the hotel AI" />
              <button type="submit" aria-label="Send message" disabled={!chatText.trim()}><Send size={17} /></button>
            </form>
          </section>
          <aside className={styles.assistantSide}>
            <section className={styles.surfaceCard}>
              <div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>LIVE HOTEL SNAPSHOT</p><h2>आपका होटल अभी</h2></div><span className={styles.liveTag}><i /> LIVE</span></div>
              <div className={styles.snapshotList}>
                <div><BedDouble size={18} /><span>Occupied rooms</span><b>{occupiedCount} / {hotelData.rooms.length}</b></div>
                <div><CheckCircle2 size={18} /><span>Ready rooms</span><b>{availableCount}</b></div>
                <div><IndianRupee size={18} /><span>Pending balance</span><b>{formatCurrency(pendingDues)}</b></div>
                <div><CalendarDays size={18} /><span>Check-ins today</span><b>{todayCheckIns}</b></div>
              </div>
              <div className={styles.occupancyBar}><span style={{ width: `${hotelData.rooms.length ? occupiedCount / hotelData.rooms.length * 100 : 0}%` }} /></div>
              <small className={styles.mutedNote}>Occupancy from the current room board</small>
            </section>
            <section className={styles.reminderCard}><div className={styles.sectionTitle}><MessageCircle size={17} /><h3>Reminder activity</h3><span>{reminderLogs.length}</span></div>
              {reminderLogs.length ? reminderLogs.slice(0, 4).map((log) => <div className={styles.reminderRow} key={`${log.room}-${log.time}`}><span className={styles.whatsappMark}>W</span><div><b>Room {log.room} · {log.guest}</b><small>{log.phone} · {log.time}</small></div><CheckCircle2 size={16} /></div>) : <p className={styles.mutedNote}>Ask “Room 104 को payment reminder भेजो” to simulate and log a WhatsApp reminder.</p>}
            </section>
            <div className={styles.safetyNote}><CircleHelp size={16} /><span>AI responses are generated from live demo data. No external AI or WhatsApp messages are sent.</span></div>
          </aside>
        </div>
      </div>
    )
  }

  function renderGuestPortal() {
    const occupiedRooms = hotelData.rooms.filter(isRoomOccupied)
    const kitchenOrders = hotelData.orders
      .filter((order) => order.status !== 'Service')
      .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    return (
      <div className={styles.tabContent}>
        <SectionIntro eyebrow="GUEST EXPERIENCE · QR PORTAL" title="Check-in and dining in one place" subtitle="A guest-friendly mobile flow that talks to your front desk and kitchen in real time." />
        <MenuManagement items={hotelData.menuItems} propertyId={propertyId} onSave={saveMenuItem} />
        <RoomQrCodes client={supabaseClient} propertyId={propertyId} hotelName={hotelData.property.name} rooms={hotelData.rooms} />
        <div className={styles.guestSplit}>
          <section className={styles.guestPhoneFrame}>
            <div className={styles.phoneNotch} />
            <div className={styles.guestPhoneHeader}><span className={styles.guestBrandMark}>श्री</span><span><strong>Shree Shyam</strong><small>Heritage & Suites · Jaipur</small></span><span className={styles.languageMini}>हिंदी</span></div>
            <div className={styles.guestWelcome}><span>नमस्ते 🙏</span><h2>आपका stay, अब और आसान</h2><p>Room में आराम से बैठकर service मंगवाएँ।</p></div>
            <label className={styles.guestRoomSelect}>YOUR ROOM<select value={selectedGuestRoom?.id ?? ''} onChange={(event) => setGuestRoomId(event.target.value)}>{occupiedRooms.map((room) => <option value={room.id} key={room.id}>Room {room.room_number} · {room.current_guest_name}</option>)}</select></label>
            <div className={styles.guestModeTabs}><button type="button" className={guestMode === 'dining' ? styles.guestModeActive : ''} onClick={() => setGuestMode('dining')}><UtensilsCrossed size={15} /> In-room dining</button><button type="button" className={guestMode === 'checkin' ? styles.guestModeActive : ''} onClick={() => setGuestMode('checkin')}><ShieldCheck size={15} /> Self check-in</button></div>
            {guestMode === 'dining' ? (
              <form className={styles.guestPhoneContent} onSubmit={submitGuestOrder}>
                <div className={styles.menuHeading}><div><b>आज का मेन्यू</b><small>Fresh from our kitchen</small></div><span>⏱ 25–30 min</span></div>
                <div className={styles.menuList}>{hotelData.menuItems.filter((item) => item.is_available).map((item) => (
                  <div className={styles.menuItem} key={item.id}><span className={styles.foodEmoji}>{item.icon}</span><div className={styles.menuDetails}><b>{language === 'hi' ? item.name_hi : item.name_en}</b><span><i className={item.is_veg ? styles.vegMark : styles.nonVegMark} /> {item.is_veg ? 'Veg' : 'Non-veg'} · {formatReportCurrency(item.price)}</span></div><div className={styles.quantityControl}><button type="button" aria-label={`Remove ${item.name_en}`} onClick={() => setCart((current) => ({ ...current, [item.id]: Math.max(0, (current[item.id] ?? 0) - 1) }))}><Minus size={13} /></button><b>{cart[item.id] ?? 0}</b><button type="button" aria-label={`Add ${item.name_en}`} onClick={() => setCart((current) => ({ ...current, [item.id]: (current[item.id] ?? 0) + 1 }))}><Plus size={13} /></button></div></div>
                ))}{!hotelData.menuItems.some((item) => item.is_available) && <p className={styles.mutedNote}>No dishes available. Add or enable dishes in Menu Management above.</p>}</div>
                <label className={styles.field}>Special instructions<input value={specialInstructions} onChange={(event) => setSpecialInstructions(event.target.value)} placeholder="Less spicy, no onion..." /></label>
                {cartItems.length > 0 && <div className={styles.cartTotal}><span>{cartItems.reduce((sum, item) => sum + cart[item.id], 0)} items · incl. 5% GST</span><b>{formatCurrency(cartTotal)}</b></div>}
                <button className={styles.guestOrderButton} type="submit" disabled={!cartItems.length || !selectedGuestRoom}><UtensilsCrossed size={16} /> Place order · {formatCurrency(cartTotal)}</button>
                <p className={styles.guestDemoNote}>Demo order only · Added to your room folio</p>
              </form>
            ) : (
              <form className={styles.selfCheckInForm} onSubmit={submitSelfCheckIn}>
                <div className={styles.selfCheckinIcon}><ShieldCheck size={21} /></div><h3>Digital check-in</h3><p>Confirm your details with the front desk.</p>
                <label className={styles.field}>Guest name<input required value={selfCheckIn.name} onChange={(event) => setSelfCheckIn((current) => ({ ...current, name: event.target.value }))} placeholder="Your full name" /></label>
                <label className={styles.field}>Phone number<input required value={selfCheckIn.phone} onChange={(event) => setSelfCheckIn((current) => ({ ...current, phone: event.target.value }))} placeholder="+91 phone number" /></label>
                <label className={styles.field}>ID number (demo only)<input value={selfCheckIn.id} onChange={(event) => setSelfCheckIn((current) => ({ ...current, id: event.target.value }))} placeholder="Do not enter real ID details" /></label>
                <label className={styles.field}>Expected arrival<input type="time" value={selfCheckIn.arrival} onChange={(event) => setSelfCheckIn((current) => ({ ...current, arrival: event.target.value }))} /></label>
                <button className={styles.guestOrderButton} type="submit"><Check size={16} /> Confirm check-in</button>
              </form>
            )}
          </section>
          <section className={styles.kitchenPanel}>
            <div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>LIVE KITCHEN + FRONT DESK</p><h2>Kitchen queue <span>ऑर्डर ट्रैकर</span></h2></div><span className={styles.liveTag}><i /> {connection === 'live' && !refreshError ? 'LIVE' : 'NOT UPDATING'}</span></div>
            {refreshError && <p className={styles.menuFormError} role="alert">New orders cannot be loaded: {refreshError}</p>}
            <div className={styles.queueSummary}><span><b>{kitchenOrders.filter((order) => order.status === 'New').length}</b><small>New</small></span><ChevronRight size={16} /><span><b>{kitchenOrders.filter((order) => order.status === 'Preparing').length}</b><small>Preparing</small></span><ChevronRight size={16} /><span><b>{kitchenOrders.filter((order) => order.status === 'Delivered').length}</b><small>Delivered</small></span></div>
            <div className={styles.orderQueue}>{kitchenOrders.length ? kitchenOrders.map((order) => (
              <article className={styles.queueCard} key={order.id}><div className={styles.queueCardHeader}><span className={styles.roomTag}>ROOM {order.room_number}</span><span className={`${styles.orderStatus} ${styles[`order_${order.status.toLowerCase()}`]}`}>{order.status}</span><small>{formatTime(new Date(order.created_at))}</small></div><p>{order.items_json.map((item) => `${item.quantity}× ${item.name}`).join(' · ')}</p>{order.note && <p><b>Note:</b> {order.note}</p>}<div className={styles.queueCardFooter}><strong>{formatCurrency(order.total_amount)} <small>incl. GST</small></strong>{order.status !== 'Delivered' && <button type="button" onClick={() => updateOrderStatus(order, order.status === 'New' ? 'Preparing' : 'Delivered')}>{order.status === 'New' ? 'Start preparing' : 'Mark delivered'} <ChevronRight size={14} /></button>}</div></article>
            )) : <div className={styles.emptyQueue}><UtensilsCrossed size={26} /><b>No orders yet</b><span>Guest orders appear here instantly.</span></div>}</div>
            <div className={styles.safetyNote}><IndianRupee size={15} /><span>Food totals include 5% demo GST and post directly to the selected room balance.</span></div>
          </section>
        </div>
      </div>
    )
  }

  function renderChannels() {
    const availableRoomsForDates = hotelData.rooms.filter((room) =>
      isRoomAvailableForDates(room, hotelData.reservations, bookingForm.checkIn, bookingForm.checkOut),
    )
    const availableCategoryRooms = availableRoomsForDates.filter((room) => room.category === bookingCategory)
    const upcomingBookings = hotelData.reservations
      .filter((booking) => booking.status === 'confirmed' && booking.check_out > localDate())
      .sort((a, b) => a.check_in.localeCompare(b.check_in))
    return (
      <div className={styles.tabContent}>
        <SectionIntro eyebrow="CONNECTED DISTRIBUTION" title="A view of every channel" subtitle="Keep inventory in sync and give guests a direct way to book without commission." />
        <section className={styles.channelHero}><div><span className={styles.liveTag}><i /> CHANNEL MANAGER</span><h2>सभी channels, एक साथ</h2><p>One live room pool · consistent rates · fewer double bookings.</p></div><div className={styles.channelHeroMetric}><b>{availableRoomsForDates.length}</b><span>rooms available for {formatBookingDate(bookingForm.checkIn)}</span></div><div className={styles.channelHeroPattern}>↗</div></section>
        <section className={styles.surfaceCard}>
        <div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>DEMO CHANNEL STATES</p><h2>OTA sync board <span>रियल-टाइम इन्वेंट्री preview</span></h2></div><span className={styles.syncStatus}><CheckCircle2 size={15} /> Demo sync ready</span></div>
        <p className={styles.channelDisclosure}>Interactive simulation only · no live OTA accounts, rates, or inventory are connected.</p>
        <div className={styles.otaGrid}>{otaNames.map((name, index) => <div className={styles.otaCard} key={name}><span className={`${styles.otaLogo} ${styles[`otaLogo${index % 4}`]}`}>{name.slice(0, 1)}</span><div><b>{name}</b><small><Check size={12} /> Demo synced · {availableRoomsForDates.length} rooms</small></div><span className={styles.otaRate}>{formatCurrency(channelRates)}<small>/night</small></span></div>)}</div>
          <div className={styles.syncControls}><label>Rate increase <b>{rateChange}%</b><input type="range" min="0" max="25" value={rateChange} onChange={(event) => setRateChange(Number(event.target.value))} /></label><button className={styles.primaryButton} type="button" onClick={() => void syncAllChannels()} disabled={isSyncing}><RefreshCw size={16} className={isSyncing ? styles.spinning : ''} />{isSyncing ? `Syncing ${syncProgress}%` : 'Bulk update rates & sync all OTAs'}</button></div>
          {isSyncing && <div className={styles.progressTrack}><span style={{ width: `${syncProgress}%` }} /></div>}
        </section>
        <div className={styles.bookingSection}>
          <section className={styles.bookingStory}><span className={styles.zeroCommission}>0% COMMISSION</span><h2>सीधे बुक करें.<br />ज़्यादा कमाएँ.</h2><p>Give every guest a beautiful direct booking experience. Your room inventory updates instantly when they reserve.</p><div className={styles.bookingBenefits}><span><CheckCircle2 size={15} /> No OTA commission</span><span><CheckCircle2 size={15} /> Instant room reservation</span><span><CheckCircle2 size={15} /> Built for mobile guests</span></div><span className={styles.bookingDecor}>SS</span></section>
          <form className={styles.bookingWidget} onSubmit={bookDirectly}>
            <div className={styles.bookingWidgetTop}><span className={styles.hotelMarkSmall}><Hotel size={17} /></span><div><b>Book your stay</b><small>{DEMO_PROPERTY_NAME} · Jaipur</small></div><span className={styles.secureTag}><ShieldCheck size={13} /> Secure</span></div>
            <div className={styles.dateFields}><label className={styles.field}>Check-in<input type="date" min={localDate()} value={bookingForm.checkIn} onChange={(event) => setBookingForm((current) => { const checkIn = event.target.value; return { ...current, checkIn, checkOut: current.checkOut <= checkIn ? addBookingDays(checkIn, 1) : current.checkOut } })} /></label><label className={styles.field}>Check-out<input type="date" min={addBookingDays(bookingForm.checkIn, 1)} value={bookingForm.checkOut} onChange={(event) => setBookingForm((current) => ({ ...current, checkOut: event.target.value }))} /></label></div>
            <label className={styles.field}>Room category<select value={bookingCategory} onChange={(event) => setBookingForm((current) => ({ ...current, category: event.target.value }))}>{bookingCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
            <div className={styles.dateFields}><label className={styles.field}>Guest name<input required value={bookingForm.name} onChange={(event) => setBookingForm((current) => ({ ...current, name: event.target.value }))} placeholder="Full name" /></label><label className={styles.field}>Phone<input required value={bookingForm.phone} onChange={(event) => setBookingForm((current) => ({ ...current, phone: event.target.value }))} placeholder="+91" /></label></div>
            <label className={styles.guestCount}><Users size={16} /> Guests <select value={bookingForm.guests} onChange={(event) => setBookingForm((current) => ({ ...current, guests: Number(event.target.value) }))}><option value={1}>1 guest</option><option value={2}>2 guests</option><option value={3}>3 guests</option><option value={4}>4 guests</option></select></label>
            <p className={styles.bookingAvailabilityNote} role="status">{availableCategoryRooms.length} {bookingCategory} room{availableCategoryRooms.length === 1 ? '' : 's'} available · {formatBookingDate(bookingForm.checkIn)} – {formatBookingDate(bookingForm.checkOut)}</p>
            <button type="submit" className={styles.bookingButton}>Check availability <ArrowUpRight size={16} /></button>
            <p className={styles.widgetFootnote}>Demo reservation only · No payment is collected</p>
          </form>
        </div>
        <section className={styles.surfaceCard}>
          <div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>ROOM-BY-ROOM DATES</p><h2>Upcoming reservations <span>बुकिंग की तारीखें</span></h2></div><span className={styles.reportTotal}>{upcomingBookings.length} stays</span></div>
          {upcomingBookings.length ? <div className={styles.bookingScheduleList}>{upcomingBookings.map((booking) => {
            const room = hotelData.rooms.find((item) => item.id === booking.room_id)
            return <div className={styles.bookingScheduleRow} key={booking.id}><b>Room {room?.room_number ?? '—'}</b><span>{booking.guest_name}</span><span>{formatBookingDate(booking.check_in)} – {formatBookingDate(booking.check_out)}</span><small>{booking.source} · {booking.booking_code}</small></div>
          })}</div> : <p className={styles.channelDisclosure}>No upcoming reservations. Dates remain open based on room availability and housekeeping status.</p>}
        </section>
      </div>
    )
  }

  function renderReports() {
    const invalidDates = Boolean(reportFilters.startDate && reportFilters.endDate && reportFilters.startDate > reportFilters.endDate)
    const report = invalidDates ? null : buildBookingReport(hotelData, reportFilters)
    const roomOptions = [...hotelData.rooms].sort((a, b) => a.room_number - b.room_number)
    const categories = [...new Set(hotelData.rooms.map((room) => room.category))].sort()
    const sources = [...new Set(hotelData.reservations.map((reservation) => reservation.source))].sort()
    const paymentSplit = (['UPI', 'Cash', 'Card'] as const).map((mode) => ({
      mode,
      amount: report?.matchingPayments.filter((payment) => payment.payment_mode === mode).reduce((sum, payment) => sum + Number(payment.amount), 0) ?? 0,
    }))
    const bookingSource = sources.map((source) => ({
      source,
      count: report?.rows.filter((row) => row.reservation.source === source).length ?? 0,
    })).filter((item) => item.count > 0)
    const extras = report?.rows.reduce((sum, row) => sum + row.extras, 0) ?? 0
    const today = indiaDateKey(new Date())
    const setDatePreset = (days: number | null) => setReportFilters((current) => ({
      ...current,
      startDate: days === null ? '' : addBookingDays(today, 1 - days),
      endDate: days === null ? '' : today,
    }))

    return (
      <div className={styles.tabContent}>
        <SectionIntro eyebrow="OWNER VIEW · BOOKINGS" title="Booking and payment reports" subtitle="Explore stays, room charges and payments recorded for each booking." />
        <div className={styles.reportTopline}>
          <div><span className={styles.eyebrow}>REPORT DATE</span><h2>{formatIndiaReportDate(reportTime)}</h2><p>Current time: {formatIndiaReportTime(reportTime)}</p><p>Current occupancy: {occupiedCount} of {hotelData.rooms.length} rooms (not filtered)</p></div>
          <div className={styles.reportActions}><button type="button" className={styles.secondaryButton} onClick={() => window.print()}><Printer size={16} /> Print report</button><button type="button" className={styles.secondaryButton} onClick={downloadNightAudit}><Download size={16} /> Night audit CSV (all records)</button></div>
        </div>

        <section className={`${styles.surfaceCard} ${styles.reportFilters}`} aria-labelledby="report-filters-title">
          <div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>REFINE YOUR REPORT</p><h2 id="report-filters-title">Filters</h2></div><button type="button" className={styles.softButton} onClick={() => setReportFilters(emptyReportFilters)}>Reset filters</button></div>
          <div className={styles.reportPresets}>
            <span>Stay dates:</span>
            <button type="button" onClick={() => setDatePreset(1)}>Today</button>
            <button type="button" onClick={() => setDatePreset(7)}>Last 7 days</button>
            <button type="button" onClick={() => setDatePreset(30)}>Last 30 days</button>
            <button type="button" onClick={() => setDatePreset(null)}>All dates</button>
          </div>
          <div className={styles.reportFilterGrid}>
            <label className={styles.field}>From date<input type="date" value={reportFilters.startDate} onChange={(event) => setReportFilters((current) => ({ ...current, startDate: event.target.value }))} /></label>
            <label className={styles.field}>To date<input type="date" value={reportFilters.endDate} onChange={(event) => setReportFilters((current) => ({ ...current, endDate: event.target.value }))} /></label>
            <label className={styles.field}>Room<select value={reportFilters.roomId} onChange={(event) => setReportFilters((current) => ({ ...current, roomId: event.target.value }))}><option value="">All rooms</option>{roomOptions.map((room) => <option key={room.id} value={room.id}>{room.room_number}</option>)}</select></label>
            <label className={styles.field}>Room category<select value={reportFilters.category} onChange={(event) => setReportFilters((current) => ({ ...current, category: event.target.value }))}><option value="">All categories</option>{categories.map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
            <label className={styles.field}>Booking status<select value={reportFilters.status} onChange={(event) => setReportFilters((current) => ({ ...current, status: event.target.value }))}><option value="">All statuses</option><option value="confirmed">Confirmed</option><option value="checked_in">Checked in</option><option value="checked_out">Checked out</option><option value="cancelled">Cancelled</option></select></label>
            <label className={styles.field}>Booking source<select value={reportFilters.source} onChange={(event) => setReportFilters((current) => ({ ...current, source: event.target.value }))}><option value="">All sources</option>{sources.map((source) => <option key={source} value={source}>{source}</option>)}</select></label>
            <label className={styles.field}>Payment mode<select value={reportFilters.paymentMode} onChange={(event) => setReportFilters((current) => ({ ...current, paymentMode: event.target.value }))}><option value="">All modes</option><option value="UPI">UPI</option><option value="Cash">Cash</option><option value="Card">Card</option></select></label>
            <label className={styles.field}>Guest, phone or booking code<input type="search" value={reportFilters.search} onChange={(event) => setReportFilters((current) => ({ ...current, search: event.target.value }))} placeholder="Search bookings" /></label>
          </div>
          <p className={styles.reportNote}>Stay dates include bookings overlapping the selected days; check-out day is excluded. Payments are linked to these bookings, regardless of payment date. A payment-mode filter shows only bookings with that mode.</p>
          {invalidDates && <p className={styles.reportError} role="alert">The end date must be on or after the start date.</p>}
        </section>

        {report && <>
          <div className={styles.reportKpis}>
            <KpiCard icon={<CalendarDays />} label="Matching bookings" value={report.rows.length} detail="Including selected statuses" tone="blue" />
            <KpiCard icon={<BedDouble />} label="Booked room charges" value={formatReportCurrency(report.roomCharges)} detail="Full amounts incl. cancellations" tone="violet" />
            <KpiCard icon={<UtensilsCrossed />} label="Linked extras" value={formatReportCurrency(extras)} detail="Food and services incl. tax" tone="amber" />
            <KpiCard icon={<IndianRupee />} label="Payments received" value={formatReportCurrency(report.received)} detail="Matching linked payments" tone="green" />
            <KpiCard icon={<IndianRupee />} label="Estimated balance" value={report.estimatedBalance === null ? 'Unavailable' : formatReportCurrency(report.estimatedBalance)} detail="Active bookings; all modes" tone="rose" />
          </div>
          <div className={styles.reportGrid}>
            <section className={styles.surfaceCard}><div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>MATCHING PAYMENTS</p><h2>Payment mode split</h2></div><span className={styles.reportTotal}>{formatReportCurrency(report.received)}</span></div><div className={styles.paymentBars}>{paymentSplit.map(({ mode, amount }) => <div className={styles.paymentBarRow} key={mode}><span className={styles.paymentModeIcon}>{mode === 'UPI' ? <QrCode size={16} /> : mode === 'Cash' ? <Banknote size={16} /> : <CreditCard size={16} />}</span><span>{mode}</span><div className={styles.barTrack}><i style={{ width: `${report.received ? amount / report.received * 100 : 0}%` }} /></div><b>{formatReportCurrency(amount)}</b></div>)}</div><div className={styles.reportFooter}>{report.matchingPayments.length} linked payments</div></section>
            <section className={styles.surfaceCard}><div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>MATCHING BOOKINGS</p><h2>Booking sources</h2></div><span className={styles.reportTotal}>{report.rows.length} stays</span></div><div className={styles.sourceList}>{bookingSource.length ? bookingSource.map((item) => <div className={styles.sourceRow} key={item.source}><span title={item.source}>{item.source}</span><div className={styles.barTrack}><i style={{ width: `${item.count / report.rows.length * 100}%` }} /></div><b>{item.count}</b><small>{Math.round(item.count / report.rows.length * 100)}%</small></div>) : <p className={styles.reportNote}>No matching bookings.</p>}</div></section>
          </div>
          <section className={`${styles.surfaceCard} ${styles.reportResults}`} aria-labelledby="report-results-title">
            <div className={styles.surfaceHeader}><div><p className={styles.eyebrow}>ROOM-WISE DETAILS</p><h2 id="report-results-title">Bookings <span>{report.rows.length} results</span></h2></div><button type="button" className={styles.primaryButton} onClick={downloadFilteredReport}><Download size={16} /> Download filtered CSV</button></div>
            <p className={styles.reportNote}>Charges are for the full booking, including cancellations, not prorated to the selected dates. Received amounts are not profit or net of refunds. Balances use all linked payments, even when a payment mode is selected.</p>
            <p className={styles.reportNote}>Actual check-in and check-out times are not recorded. Room categories shown are current, not historical. Cancelled or incomplete bookings have no estimated balance.</p>
            {(report.unlinkedPayments > 0 || report.unlinkedOrders > 0 || report.estimatedBalance === null) && <p className={styles.reportWarning} role="status">Some balances cannot be verified. Across this hotel, {report.unlinkedPayments} payment(s) and {report.unlinkedOrders} order(s) are not reliably linked to a booking and are excluded from booking totals. Missing or inconsistent payment records also make a balance unavailable.</p>}
            <div className={styles.reportTableWrap}>
              <table className={styles.reportTable}>
                <thead><tr><th scope="col">Room</th><th scope="col">Guest / booking</th><th scope="col">Stay dates</th><th scope="col">Status / source</th><th scope="col">Room charge</th><th scope="col">Extras</th><th scope="col">Matching payments</th><th scope="col">Est. balance</th></tr></thead>
                <tbody>{report.rows.map(({ reservation, room, extras: rowExtras, matchingPayments, estimatedBalance }) => (
                  <tr key={reservation.id}>
                    <td><b>{room ? room.room_number : 'Unavailable'}</b><small>{room?.category ?? 'Room not found'}</small></td>
                    <td><b>{reservation.guest_name}</b><small>{reservation.guest_phone} · {reservation.booking_code}</small></td>
                    <td>{formatBookingDate(reservation.check_in)} – {formatBookingDate(reservation.check_out)}{reservation.arrival_time && <small>Expected arrival: {reservation.arrival_time.slice(0, 5)}</small>}</td>
                    <td>{reservation.status.replace(/_/g, ' ')}<small>{reservation.source}</small></td>
                    <td>{formatReportCurrency(Number(reservation.total_amount))}</td>
                    <td>{formatReportCurrency(rowExtras)}</td>
                    <td>{formatReportCurrency(matchingPayments.reduce((sum, payment) => sum + Number(payment.amount), 0))}{matchingPayments.length > 0 && <details className={styles.paymentHistoryDetails}><summary>{matchingPayments.length} payment{matchingPayments.length === 1 ? '' : 's'}</summary><PaymentHistoryList payments={matchingPayments} /></details>}</td>
                    <td>{estimatedBalance === null ? '—' : formatReportCurrency(estimatedBalance)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            {!report.rows.length && <p className={styles.reportEmpty} role="status">No bookings match these filters.</p>}
          </section>
          {report.unlinkedPaymentRecords.length > 0 && <details className={`${styles.surfaceCard} ${styles.reportResults} ${styles.paymentHistoryDetails}`}><summary>Unlinked payments across the hotel · {report.unlinkedPaymentRecords.length}</summary><p>These payments cannot be assigned reliably to a booking. They are shown for the whole hotel, regardless of report filters.</p><PaymentHistoryList payments={report.unlinkedPaymentRecords} rooms={hotelData.rooms} /></details>}
          <p className={styles.financialDisclaimer}>This report is based on recorded bookings and linked transactions. It is not a tax invoice or an accounting statement.</p>
        </>}
      </div>
    )
  }

  if (!isHydrated) return <main className={styles.pinLoading} aria-label="Loading demo"><span className={styles.loadingLogo}><Hotel size={22} /></span></main>
  if (!isUnlocked) return renderPinGate()

  return (
    <main className={styles.appShell} lang={language}>
      <header className={styles.topbar}>
        <div className={styles.brandLockup}><span className={styles.brandSymbol}><Hotel size={20} /></span><span><strong>SHREE SHYAM</strong><small>HOTEL MANAGEMENT</small></span></div>
        <div className={styles.topbarCenter}><span className={styles.propertyDot} /><span>{hotelData.property.name}</span><ChevronDown size={14} /></div>
        <div className={styles.headerActions}>
          <span className={`${styles.connectionBadge} ${connection === 'live' ? styles.connectionLive : connection === 'local' ? styles.connectionLocal : ''}`} title={connectionNote}><i />{pendingSaves > 0 ? 'Saving to cloud…' : connection === 'live' ? 'Supabase live' : connection === 'local' ? (isPrivateWorkspace ? 'Cloud unavailable' : 'Browser demo') : 'Connecting'}</span>
          <label className={styles.languageToggle}><Languages size={16} aria-hidden="true" /><select aria-label={t('selectLanguage')} value={language} onChange={(event) => changeLanguage(event.target.value)}>{Object.entries(hotelLanguages).map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select></label>
          {!isPrivateWorkspace && <button type="button" className={styles.otaHeaderButton} onClick={simulateOtaBooking} aria-label={t('simulateOta')}><BellRing size={16} /><span>{t('simulateOta')}</span></button>}
          {!isPrivateWorkspace && <button type="button" className={styles.resetButton} onClick={resetDemo} aria-label={t('reset')}><RefreshCw size={15} /><span>{t('reset')}</span></button>}
          <button type="button" className={styles.lockButton} onClick={() => void lockDemo()} aria-label={t(isPrivateWorkspace ? 'signOut' : 'lockDemo')}><LogOut size={15} /><span>{t(isPrivateWorkspace ? 'signOut' : 'lockDemo')}</span></button>
          <button type="button" className={styles.mobileMenuButton} onClick={() => setMobileMenuOpen((current) => !current)} aria-label="Toggle menu" aria-expanded={mobileMenuOpen} aria-controls="hotel-navigation"><Menu size={19} /></button>
        </div>
      </header>
      <div className={styles.workspace}>
        <aside className={`${styles.sidebar} ${mobileMenuOpen ? styles.sidebarOpen : ''}`}>
          <div className={styles.sidebarLabel}>{t('operations')}</div>
          <nav id="hotel-navigation" aria-label="Hotel modules">{tabs.map(({ id, label, icon: Icon }) => <button type="button" key={id} onClick={() => { if (id === 'reports') setReportTime(new Date()); setActiveTab(id); setMobileMenuOpen(false) }} className={`${styles.navItem} ${activeTab === id ? styles.navActive : ''}`} aria-current={activeTab === id ? 'page' : undefined}><Icon size={18} /><span><b>{t(label)}</b></span>{activeTab === id && <ChevronRight size={16} />}</button>)}</nav>
          <div className={styles.sidebarBottom}><div className={styles.avatarHotel}>SS</div><div><b>{t(isPrivateWorkspace ? 'owner' : 'admin')}</b><small>{t(isPrivateWorkspace ? 'privateWorkspace' : 'demoWorkspace')}</small></div><ChevronDown size={15} /></div>
          <div className={styles.sidebarTag}><ShieldCheck size={14} /><span>{isPrivateWorkspace ? 'PRIVATE · CLOUD SYNC' : 'DEMO · SAMPLE DATA'}</span></div>
        </aside>
        <section className={`${styles.mainWorkspace} ${activeTab === 'reports' && !invoiceRoom && !selectedDrawerRoom ? styles.reportPrintWorkspace : ''}`}>
          <div className={styles.mobileTopbar}><span><Hotel size={17} /> {hotelData.property.name}</span><span className={styles.liveTag}><i /> LIVE</span></div>
          <p className={styles.languageNotice}>{t('translationNotice')}</p>
          {isPrivateWorkspace && loadError ? <div className={styles.connectionWarning} role="alert"><ShieldCheck size={17} /><span><b>Cloud database unavailable</b> · Changes may not have been saved. Do not continue entering records.<details open><summary>Connection details</summary>{loadError}</details><button type="button" onClick={() => window.location.reload()}>Reload saved records</button></span></div> : !isPrivateWorkspace && connection === 'local' && dataLoaded && <div className={styles.connectionWarning} role="status"><ShieldCheck size={17} /><span><b>Browser demo mode</b> · This browser has the interactive sample. Apply the Supabase migration and configure the public URL/key to enable database sync. Do not enter real guest identity information.<details><summary>Connection details</summary>{connectionNote || 'Supabase is unavailable.'}</details></span></div>}
          {languageError && <p className={styles.connectionWarning} role="alert">{languageError}</p>}
          {!dataLoaded ? <div className={styles.loadingState}><span className={styles.spinner} /><b>{t('loading')}</b><small>{t('loadingDetails')}</small></div> : (
            !loadError && <>
              {activeTab === 'frontdesk' && renderFrontDesk()}
              {activeTab === 'assistant' && renderAssistant()}
              {activeTab === 'guest' && renderGuestPortal()}
              {activeTab === 'channels' && renderChannels()}
              {activeTab === 'reports' && renderReports()}
            </>
          )}
          <footer className={styles.appFooter}>
            <span>© {new Date().getFullYear()} Shree Shyam · {isPrivateWorkspace ? 'Private Resort Management' : 'Hotel PMS Demo'}</span>
            <nav aria-label="More Shree Shyam pages">
              <Link href="/">Home</Link>
              <a href="/resort-demo">Resort Demo</a>
              <a href="/travel-demo">Travel Demo</a>
              <a href="/shree-shyam-goshala">Goshala</a>
              <a href="/goshala?demo=1">Goshala Management Demo</a>
            </nav>
            <span>Hotel management made simpler <Sparkles size={13} /></span>
          </footer>
        </section>
      </div>

      {selectedDrawerRoom && <RoomDrawer
        key={selectedDrawerRoom.id}
        room={selectedDrawerRoom}
        reservations={hotelData.reservations}
        orders={hotelData.orders}
        payments={hotelData.payments}
        language={language}
        onClose={() => setRoomDrawerId(null)}
        onCheckIn={handleCheckIn}
        onPayment={handlePayment}
        onService={handleService}
        onCheckout={handleCheckout}
        onClean={handleClean}
      />}

      {invoiceRoom && <InvoiceModal room={invoiceRoom} property={hotelData.property} reservations={hotelData.reservations} orders={hotelData.orders.filter((order) => order.room_id === invoiceRoom.id)} payments={hotelData.payments.filter((payment) => payment.room_id === invoiceRoom.id)} onClose={() => setInvoiceRoom(null)} />}

      {otaAlert && <div className={styles.otaToast} role="status"><span className={styles.otaPulse}><BellRing size={19} /></span><span><b>New OTA booking · {otaAlert.room_number}</b><small>{otaAlert.current_guest_name} · {formatCurrency(otaAlert.base_rate * 2 * (otaAlert.base_rate > 7500 ? 1.18 : 1.12))}</small><small>{hotelData.reservations.find((reservation) => reservation.room_id === otaAlert.id && reservation.status === 'confirmed')?.source ?? 'OTA'} · just now</small></span><button type="button" onClick={() => { setOtaAlert(null); setActiveTab('frontdesk'); setRoomDrawerId(otaAlert.id) }} aria-label="Open booking details"><ChevronRight size={18} /></button></div>}

      {toast && <div className={styles.toast} role="status"><CheckCircle2 size={17} />{toast.message}<button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}><X size={15} /></button></div>}
    </main>
  )
}

function PaymentHistoryList({ payments, rooms }: { payments: HotelPayment[]; rooms?: HotelRoom[] }) {
  if (!payments.length) return <p className={styles.paymentHistoryEmpty}>No linked payments recorded.</p>
  return <ol className={styles.paymentHistoryList}>{sortPaymentHistory(payments).map((payment) => (
    <li key={payment.id}>
      <span><b>{formatCurrency(Number(payment.amount))}</b> · {payment.payment_mode}{rooms && <> · Room {rooms.find((room) => room.id === payment.room_id)?.room_number ?? 'unavailable'}</>}</span>
      <small>Recorded: {formatIndiaPaymentTime(new Date(payment.created_at))}{payment.notes && <> · {payment.notes}</>}</small>
    </li>
  ))}</ol>
}

function MenuManagement({ items, propertyId, onSave }: {
  items: HotelMenuItem[]
  propertyId: string
  onSave: (item: HotelMenuItem) => Promise<string | null>
}) {
  const [draft, setDraft] = useState<MenuDraft>(emptyMenuDraft)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  function resetForm() {
    setDraft(emptyMenuDraft)
    setEditingId(null)
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const existing = items.find((item) => item.id === editingId)
    if (editingId && !existing) {
      setError('This dish is no longer available to edit. Reload the page and try again.')
      return
    }
    const result = makeMenuItem(draft, propertyId, existing?.id ?? createId(), existing)
    if (!result.item) {
      setError(result.error)
      return
    }
    setError('')
    setMessage('')
    setSaving(true)
    try {
      const saveError = await onSave(result.item)
      if (saveError) {
        setError(saveError)
        return
      }
      setMessage(`${result.item.name_en} saved. Available dishes appear in the guest menu below.`)
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  return (
    <details className={`${styles.surfaceCard} ${styles.menuManagement}`}>
      <summary><span><b>Menu Management</b><small>Add dishes, set prices and control availability</small></span><span>{items.length} dishes · Open</span></summary>
      <div className={styles.menuManagementBody}>
        <form className={styles.menuForm} onSubmit={(event) => void submit(event)}>
          <h3>{editingId ? 'Edit dish' : 'Add a dish'}</h3>
          <div className={styles.menuFormGrid}>
            <label className={styles.field}>Dish name<input required maxLength={120} value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Masala chai" /></label>
            <label className={styles.field}>Hindi name (optional)<input maxLength={120} value={draft.hindiName} onChange={(event) => setDraft((current) => ({ ...current, hindiName: event.target.value }))} placeholder="Optional" /></label>
            <label className={styles.field}>Category<input required maxLength={80} value={draft.category} onChange={(event) => setDraft((current) => ({ ...current, category: event.target.value }))} placeholder="e.g. Drinks" /></label>
            <label className={styles.field}>Price (₹)<input required type="number" min="0" max="9999999999.99" step="0.01" value={draft.price} onChange={(event) => setDraft((current) => ({ ...current, price: event.target.value }))} placeholder="e.g. 50" /></label>
            <label className={styles.field}>Food type<select value={draft.isVeg ? 'veg' : 'nonveg'} onChange={(event) => setDraft((current) => ({ ...current, isVeg: event.target.value === 'veg' }))}><option value="veg">Veg</option><option value="nonveg">Non-veg</option></select></label>
            <label className={styles.field}>Availability<select value={draft.isAvailable ? 'available' : 'unavailable'} onChange={(event) => setDraft((current) => ({ ...current, isAvailable: event.target.value === 'available' }))}><option value="available">Available</option><option value="unavailable">Unavailable</option></select></label>
          </div>
          {error && <p className={styles.menuFormError} role="alert">{error}</p>}
          {message && <p className={styles.menuFormMessage} role="status">{message}</p>}
          <div className={styles.menuFormActions}><button type="submit" className={styles.primaryButton} disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add dish'}</button>{editingId && <button type="button" className={styles.secondaryButton} disabled={saving} onClick={() => { resetForm(); setMessage('') }}>Cancel editing</button>}</div>
        </form>
        <div className={styles.managedMenuList}>
          <h3>Your dishes</h3>
          {items.length === 0 ? <p>No dishes yet. Add your first dish to display it in the guest menu.</p> : items.map((item) => (
            <div className={styles.managedMenuItem} key={item.id}>
              <span><b>{item.name_en}</b><small>{item.category} · {item.is_veg ? 'Veg' : 'Non-veg'} · {formatReportCurrency(item.price)} · {item.is_available ? 'Available' : 'Unavailable'}</small></span>
              <button type="button" className={styles.softButton} disabled={saving} aria-label={`Edit ${item.name_en}`} onClick={() => { setEditingId(item.id); setDraft(menuDraftFromItem(item)); setError(''); setMessage('') }}>Edit</button>
            </div>
          ))}
          <p>Unavailable dishes are hidden from the guest menu. Existing orders are not changed.</p>
        </div>
      </div>
    </details>
  )
}

function KpiCard({ icon, label, value, detail, tone }: { icon: ReactNode; label: string; value: string | number; detail: string; tone: string }) {
  const valueSize = String(value).length > 8 ? styles.kpiValue_small : styles.kpiValue_normal
  return <article className={`${styles.kpiCard} ${styles[`kpi_${tone}`]} ${valueSize}`}><span className={styles.kpiIcon}>{icon}</span><span className={styles.kpiLabel}>{label}</span><strong>{value}</strong><small>{detail}</small></article>
}

function SectionIntro({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return <header className={styles.sectionIntro}><p className={styles.eyebrow}>{eyebrow}</p><h1>{title}</h1><p>{subtitle}</p></header>
}

function InvoiceModal({ room, property, reservations, orders, payments, onClose }: { room: HotelRoom; property: HotelDemoData['property']; reservations: HotelReservation[]; orders: HotelFoodOrder[]; payments: HotelPayment[]; onClose: () => void }) {
  const invoiceBooking = reservations
    .filter((reservation) => reservation.room_id === room.id && reservation.status === 'checked_out')
    .sort((left, right) => right.check_in.localeCompare(left.check_in))[0]
  const invoiceOrders = orders.filter((order) => !order.reservation_id || order.reservation_id === invoiceBooking?.id)
  const invoicePayments = payments.filter((payment) => !payment.reservation_id || payment.reservation_id === invoiceBooking?.id)
  const nights = room.check_in_date && room.check_out_date ? bookingNights(room.check_in_date, room.check_out_date) : 1
  const roomSubtotal = room.base_rate * nights
  const roomTax = roomSubtotal * (room.base_rate > 7500 ? 0.18 : 0.12)
  const foodTotal = invoiceOrders.reduce((sum, order) => sum + order.total_amount, 0)
  const serviceTotal = invoiceOrders.filter((order) => order.status === 'Service').reduce((sum, order) => sum + order.total_amount, 0)
  const foodGst = invoiceOrders.filter((order) => order.status !== 'Service').reduce((sum, order) => sum + order.gst_amount, 0)
  const total = roomSubtotal + roomTax + foodTotal
  const paid = invoicePayments.reduce((sum, payment) => sum + payment.amount, 0)
  return <div className={styles.overlay} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className={styles.invoiceModal} role="dialog" aria-modal="true" aria-labelledby="invoice-title"><div className={styles.invoiceActions}><span className={styles.liveTag}><CheckCircle2 size={14} /> CHECK-OUT COMPLETE</span><button type="button" className={styles.iconButton} aria-label="Close invoice" onClick={onClose}><X size={18} /></button></div><div className={styles.invoicePaper}><div className={styles.invoiceHead}><div><span className={styles.invoiceLogo}><Hotel size={21} /></span><h2>{property.name}</h2><p>{property.city}</p><p>GSTIN: {property.gstin}</p></div><div className={styles.invoiceTitle}><span>TAX INVOICE</span><h1 id="invoice-title">GST Invoice</h1><p>INV-{room.room_number}-{localDate().replace(/-/g, '')}</p></div></div><div className={styles.invoiceGuest}><span><small>BILLED TO</small><b>{room.current_guest_name ?? 'Hotel Guest'}</b><small>Room {room.room_number} · {room.current_guest_phone ?? ''}</small></span><span><small>INVOICE DATE</small><b>{new Date().toLocaleDateString('en-IN')}</b></span></div><table className={styles.invoiceTable}><thead><tr><th>Description</th><th>Qty</th><th>Tax</th><th>Amount</th></tr></thead><tbody><tr><td>Room tariff · {room.category}</td><td>{nights} night(s)</td><td>{room.base_rate > 7500 ? '18%' : '12%'}</td><td>{formatCurrency(roomSubtotal)}</td></tr>{invoiceOrders.map((order) => <tr key={order.id}><td>{order.items_json.map((item) => item.name).join(', ')}</td><td>{order.items_json.reduce((sum, item) => sum + item.quantity, 0)}</td><td>{order.status === 'Service' ? '—' : '5%'}</td><td>{formatCurrency(order.subtotal)}</td></tr>)}</tbody></table><div className={styles.invoiceTotals}><span>Room GST</span><b>{formatCurrency(roomTax)}</b><span>Food GST</span><b>{formatCurrency(foodGst)}</b><span>Extra services</span><b>{formatCurrency(serviceTotal)}</b><span>Amount paid</span><b>− {formatCurrency(paid)}</b><strong>Grand total</strong><strong>{formatCurrency(total)}</strong><strong>Balance due</strong><strong>{formatCurrency(Math.max(0, total - paid))}</strong></div><div className={styles.invoiceFoot}><span>Thank you for staying with us. शुभ यात्रा!</span><span>This is a demo invoice preview · Not a tax document</span></div></div><div className={styles.invoiceModalActions}><button type="button" className={styles.secondaryButton} onClick={onClose}>Close</button><button type="button" className={styles.primaryButton} onClick={() => window.print()}><Printer size={16} /> Print invoice</button></div></section></div>
}
