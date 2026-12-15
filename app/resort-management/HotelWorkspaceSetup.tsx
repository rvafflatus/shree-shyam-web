'use client'

import { useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'

type RoomDraft = {
  roomNumber: string
  floor: string
  category: string
  nightlyRate: string
}

type HotelWorkspaceSetupProps = {
  propertyId: string
  initialName: string
  initialCity: string
  onComplete: () => void
}

const createRoomDraft = (): RoomDraft => ({
  roomNumber: '',
  floor: '1',
  category: '',
  nightlyRate: '',
})

export default function HotelWorkspaceSetup({
  propertyId,
  initialName,
  initialCity,
  onComplete,
}: HotelWorkspaceSetupProps) {
  const [hotelName, setHotelName] = useState(initialName)
  const [city, setCity] = useState(initialCity)
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [gstin, setGstin] = useState('')
  const [checkInTime, setCheckInTime] = useState('14:00')
  const [checkOutTime, setCheckOutTime] = useState('11:00')
  const [rooms, setRooms] = useState<RoomDraft[]>([createRoomDraft()])
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function updateRoom(index: number, field: keyof RoomDraft, value: string) {
    setRooms((current) =>
      current.map((room, roomIndex) =>
        roomIndex === index ? { ...room, [field]: value } : room,
      ),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    const roomNumbers = rooms.map((room) => Number(room.roomNumber))
    if (new Set(roomNumbers).size !== roomNumbers.length) {
      setErrorMessage('Room numbers must be unique.')
      return
    }

    if (checkInTime === checkOutTime) {
      setErrorMessage('Check-in and check-out times must be different.')
      return
    }

    setIsSaving(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase.rpc('setup_hotel_workspace', {
        p_property_id: propertyId,
        p_name: hotelName.trim(),
        p_city: city.trim(),
        p_address: address.trim(),
        p_contact_phone: phone.trim(),
        p_gstin: gstin.trim().toUpperCase(),
        p_check_in_time: checkInTime,
        p_check_out_time: checkOutTime,
        p_rooms: rooms.map((room) => ({
          room_number: Number(room.roomNumber),
          floor: Number(room.floor),
          category: room.category.trim(),
          base_rate: Number(room.nightlyRate),
        })),
      })

      if (error) throw new Error(error.message)
      if (data !== propertyId) {
        throw new Error('The database did not confirm the hotel workspace setup.')
      }

      onComplete()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to save the hotel setup.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <section className="mx-auto w-full max-w-4xl rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-300">Hotel Management Portal</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Set up your hotel workspace</h1>
        <p className="mt-2 text-sm leading-6 text-slate-300">
          Add your hotel details and real room inventory. These details will be saved only in this hotel&apos;s workspace.
        </p>

        <form className="mt-7 space-y-8" onSubmit={handleSubmit}>
          <section aria-labelledby="property-details-heading">
            <h2 id="property-details-heading" className="text-lg font-semibold">Hotel details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-200">
                Hotel name
                <input
                  required
                  maxLength={120}
                  value={hotelName}
                  onChange={(event) => setHotelName(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white"
                />
              </label>
              <label className="block text-sm font-medium text-slate-200">
                City
                <input
                  required
                  maxLength={120}
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white"
                />
              </label>
              <label className="block text-sm font-medium text-slate-200 sm:col-span-2">
                Full address
                <textarea
                  maxLength={300}
                  rows={2}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white"
                />
              </label>
              <label className="block text-sm font-medium text-slate-200">
                Contact phone
                <input
                  type="tel"
                  maxLength={30}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white"
                />
              </label>
              <label className="block text-sm font-medium text-slate-200">
                GSTIN (optional)
                <input
                  maxLength={15}
                  value={gstin}
                  onChange={(event) => setGstin(event.target.value.toUpperCase())}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white"
                />
              </label>
              <label className="block text-sm font-medium text-slate-200">
                Check-in time
                <input
                  type="time"
                  required
                  value={checkInTime}
                  onChange={(event) => setCheckInTime(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white"
                />
              </label>
              <label className="block text-sm font-medium text-slate-200">
                Check-out time
                <input
                  type="time"
                  required
                  value={checkOutTime}
                  onChange={(event) => setCheckOutTime(event.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2.5 text-white"
                />
              </label>
            </div>
          </section>

          <section aria-labelledby="room-inventory-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="room-inventory-heading" className="text-lg font-semibold">Room inventory</h2>
                <p className="mt-1 text-sm text-slate-300">Enter each room with its number, floor, category, and nightly rate.</p>
              </div>
              <button
                type="button"
                onClick={() => setRooms((current) => [...current, createRoomDraft()])}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-300/50 px-3 py-2 text-sm font-semibold text-amber-200 hover:bg-white/5"
              >
                <Plus size={16} />
                Add room
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {rooms.map((room, index) => (
                <div key={index} className="grid gap-3 rounded-xl border border-white/10 bg-slate-900/70 p-4 sm:grid-cols-[1fr_1fr_1.5fr_1.2fr_auto]">
                  <label className="block text-xs font-medium text-slate-300">
                    Room number
                    <input
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={room.roomNumber}
                      onChange={(event) => updateRoom(index, 'roomNumber', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="block text-xs font-medium text-slate-300">
                    Floor
                    <input
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={room.floor}
                      onChange={(event) => updateRoom(index, 'floor', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="block text-xs font-medium text-slate-300">
                    Room category
                    <input
                      required
                      maxLength={80}
                      value={room.category}
                      onChange={(event) => updateRoom(index, 'category', event.target.value)}
                      placeholder="e.g. Deluxe"
                      className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="block text-xs font-medium text-slate-300">
                    Nightly rate (INR)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={room.nightlyRate}
                      onChange={(event) => updateRoom(index, 'nightlyRate', event.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <button
                    type="button"
                    aria-label={`Remove room row ${index + 1}`}
                    onClick={() => setRooms((current) => current.filter((_, roomIndex) => roomIndex !== index))}
                    className="mt-auto inline-flex size-10 items-center justify-center rounded-lg border border-red-400/30 text-red-200 hover:bg-red-950/50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {errorMessage && <p role="alert" className="rounded-lg bg-red-950/60 p-3 text-sm text-red-200">{errorMessage}</p>}

          <div className="border-t border-white/10 pt-5">
            <p className="mb-4 text-xs leading-5 text-slate-400">
              Saving replaces unused starter room rows with the inventory above. This initial setup is saved once; contact support if it needs changing later.
            </p>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-lg bg-amber-400 px-4 py-3 font-semibold text-slate-950 hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60 sm:w-auto"
            >
              {isSaving ? 'Saving hotel setup…' : 'Save setup and open management'}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}
