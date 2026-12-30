'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { createClient } from '@/utils/supabase/client'
import { createId, type HotelMenuItem, type OrderItem, type OrderStatus } from '@/components/hotel-demo/data'
import styles from './RoomOrder.module.css'

type MenuEntry = Pick<HotelMenuItem, 'id' | 'name_en' | 'name_hi' | 'category' | 'price' | 'is_veg' | 'icon'>
type RoomOrdering = {
  hotel_name: string
  room_number: number
  enabled?: boolean
  can_order: boolean
  menu: MenuEntry[]
  orders: Array<{ id: string; items: OrderItem[]; total_amount: number; status: OrderStatus; created_at: string }>
}

const MAX_QUANTITY = 20

const statusLabels: Record<OrderStatus, string> = {
  New: 'Received · मिल गया',
  Preparing: 'Preparing · बन रहा है',
  Delivered: 'Delivered · पहुँच गया',
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount)

export default function RoomOrder({ token }: { token: string }) {
  // undefined: still loading · null: the code is not valid
  const [data, setData] = useState<RoomOrdering | null | undefined>(undefined)
  const [loadError, setLoadError] = useState('')
  const [orderError, setOrderError] = useState('')
  const [message, setMessage] = useState('')
  const [cart, setCart] = useState<Record<string, number>>({})
  const [note, setNote] = useState('')
  const [pin, setPin] = useState('')
  const [isPlacing, setIsPlacing] = useState(false)
  // Reused when retrying an unchanged cart, so a lost response cannot order twice.
  const orderId = useRef<string | null>(null)

  const load = useCallback(async () => {
    try {
      const { data: result, error } = await createClient().rpc('get_room_ordering', { p_token: token })
      if (error) throw error
      setData(result as RoomOrdering | null)
      setLoadError('')
    } catch (error) {
      console.error('Unable to load room service.', error)
      setLoadError('Unable to reach room service. Check your internet connection.')
    }
  }, [token])

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0)
    const timer = window.setInterval(() => void load(), 10_000)
    return () => {
      window.clearTimeout(initial)
      window.clearInterval(timer)
    }
  }, [load])

  if (!data) {
    return (
      <main className={styles.page}>
        <div className={styles.notice} role="status">
          {data === null
            ? 'This QR code is not valid. Please contact the front desk.'
            : loadError || 'Loading menu…'}
          {data === undefined && loadError && <button type="button" onClick={() => void load()}>Try again</button>}
        </div>
      </main>
    )
  }

  // Dishes that become unavailable drop out of the cart automatically.
  const cartItems = data.menu.filter((item) => cart[item.id])
  const itemCount = cartItems.reduce((sum, item) => sum + cart[item.id], 0)
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * cart[item.id], 0)
  const total = subtotal + Math.round(subtotal * 5) / 100
  const categories = [...new Set(data.menu.map((item) => item.category))]

  function changeQuantity(id: string, change: number) {
    orderId.current = null
    setMessage('')
    setOrderError('')
    setCart((current) => ({ ...current, [id]: Math.min(MAX_QUANTITY, Math.max(0, (current[id] ?? 0) + change)) }))
  }

  async function placeOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!cartItems.length || pin.length !== 4 || isPlacing) return
    setIsPlacing(true)
    setMessage('')
    setOrderError('')
    orderId.current ??= createId()
    try {
      const { data: placedId, error } = await createClient().rpc('place_room_order', {
        p_token: token,
        p_order_id: orderId.current,
        p_items: cartItems.map((item) => ({ id: item.id, quantity: cart[item.id] })),
        p_note: note,
        p_pin: pin,
      })
      if (error) throw error
      if (!placedId) {
        setPin('')
        setOrderError('Wrong PIN · गलत PIN. Please check with the front desk.')
        return
      }
      orderId.current = null
      setCart({})
      setNote('')
      setMessage('Order sent to the kitchen · आपका ऑर्डर भेज दिया गया है')
    } catch (error) {
      console.error('Unable to place the room order.', error)
      // P0001 carries a guest-friendly reason raised by place_room_order.
      const isReason = typeof error === 'object' && error !== null && 'code' in error && error.code === 'P0001'
      setOrderError(isReason && 'message' in error ? String(error.message) : 'Could not send your order. Please try again.')
    } finally {
      await load()
      setIsPlacing(false)
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1>{data.hotel_name}</h1>
        <p>Room {data.room_number} · Room service</p>
      </header>

      {loadError && <p className={styles.error} role="alert">{loadError}</p>}
      {!data.can_order && (
        <p className={styles.notice}>
          {data.enabled === false ? 'QR ordering is turned off. Please call the front desk.' : 'Ordering is available only after check-in. Please contact the front desk.'}
        </p>
      )}
      {message && <p className={styles.success} role="status">{message}</p>}

      {data.orders.length > 0 && (
        <section className={styles.card}>
          <h2>Your orders · आपके ऑर्डर</h2>
          {data.orders.map((order) => (
            <div className={styles.order} key={order.id}>
              <span>{order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}</span>
              <b>{statusLabels[order.status] ?? order.status}</b>
              <small>{formatCurrency(order.total_amount)}</small>
            </div>
          ))}
        </section>
      )}

      <form onSubmit={placeOrder}>
        {categories.map((category) => (
          <section className={styles.card} key={category}>
            <h2>{category}</h2>
            {data.menu.filter((item) => item.category === category).map((item) => (
              <div className={styles.item} key={item.id}>
                <span className={styles.icon} aria-hidden="true">{item.icon}</span>
                <div>
                  <b>{item.name_en}</b>
                  {item.name_hi !== item.name_en && <span lang="hi">{item.name_hi}</span>}
                  <small><i className={item.is_veg ? styles.veg : styles.nonVeg} />{item.is_veg ? 'Veg' : 'Non-veg'} · {formatCurrency(item.price)}</small>
                </div>
                {data.can_order && (
                  <div className={styles.quantity}>
                    <button type="button" aria-label={`Remove ${item.name_en}`} disabled={isPlacing || !cart[item.id]} onClick={() => changeQuantity(item.id, -1)}>−</button>
                    <b>{cart[item.id] ?? 0}</b>
                    <button type="button" aria-label={`Add ${item.name_en}`} disabled={isPlacing || cart[item.id] === MAX_QUANTITY} onClick={() => changeQuantity(item.id, 1)}>+</button>
                  </div>
                )}
              </div>
            ))}
          </section>
        ))}
        {!data.menu.length && data.enabled !== false && <p className={styles.notice}>No dishes are available right now.</p>}

        {data.can_order && (
          <div className={styles.checkout}>
            <label>
              Special instructions
              <input value={note} maxLength={200} disabled={isPlacing} placeholder="Less spicy, no onion…" onChange={(event) => { orderId.current = null; setNote(event.target.value) }} />
            </label>
            <label>
              Stay PIN (given at check-in)
              <input value={pin} inputMode="numeric" autoComplete="off" maxLength={4} disabled={isPlacing} placeholder="4 digits" onChange={(event) => setPin(event.target.value.replace(/\D/g, ''))} />
            </label>
            {orderError && <p className={styles.error} role="alert">{orderError}</p>}
            <button type="submit" disabled={!cartItems.length || pin.length !== 4 || isPlacing}>
              {isPlacing ? 'Sending…' : `Place order · ${itemCount} item${itemCount === 1 ? '' : 's'} · ${formatCurrency(total)}`}
            </button>
            <small>Includes 5% GST · Added to your room bill</small>
          </div>
        )}
      </form>
    </main>
  )
}
