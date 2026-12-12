export const DEMO_PROPERTY_ID = '11111111-1111-4111-8111-111111111111'
export const DEMO_PROPERTY_NAME = 'Shree Shyam Heritage & Suites'

export type RoomStatus = 'vacant' | 'occupied' | 'reserved' | 'dirty' | 'payment_pending'
export type HousekeepingStatus = 'clean' | 'dirty'
export type RoomCategory = 'Standard' | 'Deluxe' | 'Luxury Suite'
export type PaymentMode = 'Cash' | 'UPI' | 'Card'
export type OrderStatus = 'New' | 'Preparing' | 'Delivered'
export type ReservationStatus = 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled'

export type HotelProperty = {
  id: string
  name: string
  city: string
  gstin: string
  currency: string
  default_language: string
}

export type HotelRoom = {
  id: string
  property_id: string
  room_number: number
  floor: number
  category: RoomCategory
  base_rate: number
  status: RoomStatus
  housekeeping_status: HousekeepingStatus
  current_guest_name: string | null
  current_guest_phone: string | null
  check_in_date: string | null
  check_out_date: string | null
  pending_amount: number
}

export type HotelReservation = {
  id: string
  property_id: string
  room_id: string
  booking_code: string
  source: string
  guest_name: string
  guest_phone: string
  id_type: string | null
  id_number: string | null
  adult_count: number
  child_count: number
  arrival_time: string | null
  check_in: string
  check_out: string
  total_amount: number
  paid_amount: number
  status: ReservationStatus
  created_at: string
}

export type HotelMenuItem = {
  id: string
  property_id: string
  name_en: string
  name_hi: string
  category: string
  price: number
  is_veg: boolean
  is_available: boolean
  icon: string
}

export type OrderItem = {
  name: string
  quantity: number
  price: number
}

export type HotelFoodOrder = {
  id: string
  property_id: string
  room_id: string
  reservation_id: string | null
  room_number: number
  items_json: OrderItem[]
  subtotal: number
  gst_amount: number
  total_amount: number
  status: OrderStatus | 'Service'
  created_at: string
}

export type HotelPayment = {
  id: string
  property_id: string
  room_id: string
  reservation_id: string | null
  amount: number
  payment_mode: PaymentMode
  notes: string | null
  created_at: string
}

export type HotelWhatsAppLog = {
  id: string
  property_id: string
  room_id: string
  room_number: number
  guest_name: string
  guest_phone: string
  message: string
  created_at: string
}

export type HotelDemoData = {
  property: HotelProperty
  rooms: HotelRoom[]
  reservations: HotelReservation[]
  menuItems: HotelMenuItem[]
  orders: HotelFoodOrder[]
  payments: HotelPayment[]
  reminders: HotelWhatsAppLog[]
}

export const TABLES = {
  properties: 'hotel_properties',
  rooms: 'hotel_rooms',
  reservations: 'hotel_reservations',
  menuItems: 'hotel_menu_items',
  orders: 'hotel_food_orders',
  payments: 'hotel_payments',
  reminders: 'hotel_whatsapp_logs',
} as const

export type HotelTable = (typeof TABLES)[keyof typeof TABLES]

export function localDate(offset = 0): string {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function createSeedData(): HotelDemoData {
  const property: HotelProperty = {
    id: DEMO_PROPERTY_ID,
    name: DEMO_PROPERTY_NAME,
    city: 'Jaipur, Rajasthan',
    gstin: '08AABCS1234K1Z2',
    currency: 'INR',
    default_language: 'hi',
  }

  const roomSeed: Array<{
    number: number
    category: RoomCategory
    rate: number
    status: RoomStatus
    guest?: string
    phone?: string
    pending?: number
    checkIn?: number
    checkOut?: number
  }> = [
    { number: 101, category: 'Standard', rate: 3200, status: 'occupied', guest: 'Aarav Sharma', phone: '+91 98XXX 10XX1', pending: 0, checkIn: 0, checkOut: 2 },
    { number: 102, category: 'Standard', rate: 3200, status: 'payment_pending', guest: 'Meera Patel', phone: '+91 98XXX 10XX2', pending: 1180, checkIn: -1, checkOut: 1 },
    { number: 103, category: 'Standard', rate: 3200, status: 'reserved', guest: 'Rohan Gupta', phone: '+91 98XXX 10XX3', pending: 0, checkIn: 1, checkOut: 3 },
    { number: 104, category: 'Deluxe', rate: 4800, status: 'payment_pending', guest: 'Pooja Verma', phone: '+91 98XXX 10XX4', pending: 2872.5, checkIn: 0, checkOut: 2 },
    { number: 105, category: 'Deluxe', rate: 4800, status: 'dirty', pending: 0 },
    { number: 106, category: 'Deluxe', rate: 4800, status: 'vacant', pending: 0 },
    { number: 107, category: 'Deluxe', rate: 4800, status: 'occupied', guest: 'Kabir Singh', phone: '+91 98XXX 10XX7', pending: 0, checkIn: -1, checkOut: 1 },
    { number: 108, category: 'Deluxe', rate: 4800, status: 'vacant', pending: 0 },
    { number: 109, category: 'Luxury Suite', rate: 7800, status: 'dirty', pending: 0 },
    { number: 110, category: 'Luxury Suite', rate: 7800, status: 'vacant', pending: 0 },
    { number: 111, category: 'Luxury Suite', rate: 7800, status: 'vacant', pending: 0 },
    { number: 112, category: 'Luxury Suite', rate: 7800, status: 'vacant', pending: 0 },
  ]

  const rooms = roomSeed.map((room, index): HotelRoom => ({
    id: `10000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
    property_id: DEMO_PROPERTY_ID,
    room_number: room.number,
    floor: room.number < 105 ? 1 : room.number < 109 ? 2 : 3,
    category: room.category,
    base_rate: room.rate,
    status: room.status,
    housekeeping_status: room.status === 'dirty' ? 'dirty' : 'clean',
    current_guest_name: room.guest ?? null,
    current_guest_phone: room.phone ?? null,
    check_in_date: room.checkIn === undefined ? null : localDate(room.checkIn),
    check_out_date: room.checkOut === undefined ? null : localDate(room.checkOut),
    pending_amount: room.pending ?? 0,
  }))

  const reservationSeed = [
    { room: 101, code: 'SS-2401', source: 'Direct', name: 'Aarav Sharma', phone: '98765 43210', in: 0, out: 2, total: 7168, paid: 7168, status: 'checked_in' as const },
    { room: 102, code: 'SS-2402', source: 'MakeMyTrip', name: 'Meera Patel', phone: '+91 98XXX 10XX2', in: -1, out: 1, total: 7168, paid: 6219, status: 'checked_in' as const },
    { room: 103, code: 'SS-2403', source: 'Booking.com', name: 'Rohan Gupta', phone: '+91 98XXX 10XX3', in: 1, out: 3, total: 7168, paid: 0, status: 'confirmed' as const },
    { room: 104, code: 'SS-2404', source: 'Direct', name: 'Pooja Verma', phone: '+91 98XXX 10XX4', in: 0, out: 2, total: 10752, paid: 8352, status: 'checked_in' as const },
    { room: 107, code: 'SS-2405', source: 'Goibibo', name: 'Kabir Singh', phone: '+91 98XXX 10XX7', in: -1, out: 1, total: 10752, paid: 10752, status: 'checked_in' as const },
  ]

  const reservations = reservationSeed.map((booking, index): HotelReservation => ({
    id: `20000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
    property_id: DEMO_PROPERTY_ID,
    room_id: rooms.find((room) => room.room_number === booking.room)!.id,
    booking_code: booking.code,
    source: booking.source,
    guest_name: booking.name,
    guest_phone: booking.phone,
    id_type: null,
    id_number: null,
    adult_count: 2,
    child_count: 0,
    arrival_time: null,
    check_in: localDate(booking.in),
    check_out: localDate(booking.out),
    total_amount: booking.total,
    paid_amount: booking.paid,
    status: booking.status,
    created_at: new Date().toISOString(),
  }))

  const menuSeed: Array<[string, string, string, number, boolean, string]> = [
    ['Aloo Paratha', 'आलू पराठा', 'Breakfast', 120, true, '🫓'],
    ['Poha', 'पोहा', 'Breakfast', 90, true, '🍲'],
    ['Masala Chai', 'मसाला चाय', 'Beverages', 50, true, '☕'],
    ['Paneer Butter Masala', 'पनीर बटर मसाला', 'Main course', 260, true, '🍛'],
    ['Dal Tadka', 'दाल तड़का', 'Main course', 190, true, '🥘'],
    ['Veg Biryani', 'वेज बिरयानी', 'Main course', 220, true, '🍚'],
    ['Cold Coffee', 'कोल्ड कॉफी', 'Beverages', 110, true, '🥤'],
    ['Chicken Curry', 'चिकन करी', 'Main course', 320, false, '🍗'],
  ]

  const menuItems = menuSeed.map(([name_en, name_hi, category, price, is_veg, icon], index): HotelMenuItem => ({
    id: `30000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
    property_id: DEMO_PROPERTY_ID,
    name_en,
    name_hi,
    category,
    price,
    is_veg,
    is_available: true,
    icon,
  }))

  const orders: HotelFoodOrder[] = [
    {
      id: '40000000-0000-4000-8000-000000000001',
      property_id: DEMO_PROPERTY_ID,
      room_id: rooms[1].id,
      reservation_id: reservations[1].id,
      room_number: 102,
      items_json: [{ name: 'Masala Chai', quantity: 2, price: 50 }, { name: 'Aloo Paratha', quantity: 1, price: 120 }],
      subtotal: 220,
      gst_amount: 11,
      total_amount: 231,
      status: 'Delivered',
      created_at: new Date().toISOString(),
    },
    {
      id: '40000000-0000-4000-8000-000000000002',
      property_id: DEMO_PROPERTY_ID,
      room_id: rooms[3].id,
      reservation_id: reservations[3].id,
      room_number: 104,
      items_json: [{ name: 'Paneer Butter Masala', quantity: 1, price: 260 }, { name: 'Dal Tadka', quantity: 1, price: 190 }],
      subtotal: 450,
      gst_amount: 22.5,
      total_amount: 472.5,
      status: 'Preparing',
      created_at: new Date().toISOString(),
    },
  ]

  const payments: HotelPayment[] = [
    { id: '50000000-0000-4000-8000-000000000001', property_id: DEMO_PROPERTY_ID, room_id: rooms[0].id, reservation_id: reservations[0].id, amount: 7168, payment_mode: 'UPI', notes: 'Advance + room tariff', created_at: new Date().toISOString() },
    { id: '50000000-0000-4000-8000-000000000002', property_id: DEMO_PROPERTY_ID, room_id: rooms[1].id, reservation_id: reservations[1].id, amount: 6219, payment_mode: 'Cash', notes: 'Check-in payment', created_at: new Date().toISOString() },
    { id: '50000000-0000-4000-8000-000000000003', property_id: DEMO_PROPERTY_ID, room_id: rooms[3].id, reservation_id: reservations[3].id, amount: 8352, payment_mode: 'Card', notes: 'Advance payment', created_at: new Date().toISOString() },
    { id: '50000000-0000-4000-8000-000000000004', property_id: DEMO_PROPERTY_ID, room_id: rooms[6].id, reservation_id: reservations[4].id, amount: 10752, payment_mode: 'UPI', notes: 'Room tariff', created_at: new Date().toISOString() },
  ]

  return { property, rooms, reservations, menuItems, orders, payments, reminders: [] }
}

export function createOwnerSeedData(ownerId: string): HotelDemoData {
  const demo = createSeedData()

  return {
    property: {
      ...demo.property,
      id: ownerId,
      name: 'Shree Shyam Resort',
      city: '',
      gstin: '',
    },
    rooms: demo.rooms.map((room) => ({
      ...room,
      id: createId(),
      property_id: ownerId,
      status: 'vacant' as const,
      housekeeping_status: 'clean' as const,
      current_guest_name: null,
      current_guest_phone: null,
      check_in_date: null,
      check_out_date: null,
      pending_amount: 0,
    })),
    reservations: [],
    menuItems: [],
    orders: [],
    payments: [],
    reminders: [],
  }
}
