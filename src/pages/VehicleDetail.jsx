import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { CalendarDays, CarFront, ChevronLeft, Loader2 } from 'lucide-react'
import { differenceInDays, format, isBefore, parseISO, startOfToday } from 'date-fns'
import { supabase } from '../lib/supabase'

export default function VehicleDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { userId } = useAuth()

  const [vehicle, setVehicle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookedDates, setBookedDates] = useState([])

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)

      const [{ data: vehicleData }, { data: bookingWindows }] = await Promise.all([
        supabase.from('vehicles').select('*').eq('id', id).single(),
        supabase
          .from('bookings')
          .select('start_date, end_date')
          .eq('vehicle_id', id)
          .in('status', ['pending', 'confirmed'])
      ])

      if (!active) return

      setVehicle(vehicleData || null)
      setBookedDates(bookingWindows || [])
      setLoading(false)
    }

    loadData()

    return () => {
      active = false
    }
  }, [id])

  const totalDays = useMemo(() => {
    if (!startDate || !endDate) return 0
    const start = parseISO(startDate)
    const end = parseISO(endDate)
    if (isBefore(end, start)) return 0
    return differenceInDays(end, start) + 1
  }, [startDate, endDate])

  const conflict = useMemo(() => {
    if (!startDate || !endDate) return false
    const start = parseISO(startDate)
    const end = parseISO(endDate)

    return bookedDates.some((windowItem) => {
      const windowStart = parseISO(windowItem.start_date)
      const windowEnd = parseISO(windowItem.end_date)
      return start <= windowEnd && end >= windowStart
    })
  }, [startDate, endDate, bookedDates])

  const previewTotal = totalDays > 0 && vehicle ? totalDays * Number(vehicle.price_per_day || 0) : 0
  const minDate = format(new Date(), 'yyyy-MM-dd')

  async function handleBooking() {
    if (!userId) {
      alert('Please log in from the top navigation to book a vehicle.')
      return
    }

    if (!startDate || !endDate) {
      alert('Please select both start and end dates.')
      return
    }

    const start = parseISO(startDate)
    const end = parseISO(endDate)

    if (isBefore(start, startOfToday())) {
      alert('Start date cannot be in the past.')
      return
    }

    if (isBefore(end, start)) {
      alert('End date must be after the start date.')
      return
    }

    if (conflict) {
      alert('Selected dates overlap with an existing booking.')
      return
    }

    setBookingLoading(true)

    const totalPrice = previewTotal

    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert([
        {
          user_id: userId,
          vehicle_id: id,
          start_date: startDate,
          end_date: endDate,
          total_price: totalPrice,
          status: 'confirmed'
        }
      ])
      .select()
      .single()

    if (bookingError) {
      alert(`Booking failed: ${bookingError.message}`)
      setBookingLoading(false)
      return
    }

    const invoiceNumber = `INV-${Date.now().toString(36).toUpperCase()}`

    await supabase.from('invoices').insert([
      {
        booking_id: booking.id,
        invoice_number: invoiceNumber,
        amount: totalPrice,
        payment_status: 'unpaid',
        payment_method: 'pending'
      }
    ])

    setBookingLoading(false)
    navigate(`/invoice/${booking.id}`)
  }

  if (loading) {
    return (
      <div className="panel page-enter mx-auto flex max-w-3xl items-center justify-center p-16">
        <Loader2 className="animate-spin text-sky-600" size={36} />
      </div>
    )
  }

  if (!vehicle) {
    return (
      <div className="panel page-enter mx-auto max-w-2xl p-12 text-center">
        <h2 className="heading-display text-2xl font-bold">Vehicle not found</h2>
        <p className="mt-2 text-slate-600">This listing may have been removed from the fleet.</p>
      </div>
    )
  }

  return (
    <div className="page-enter space-y-6">
      <Link to="/" className="btn-ghost">
        <ChevronLeft size={16} />
        Back to fleet
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <section className="panel overflow-hidden">
          <div className="relative aspect-[16/10] bg-slate-200">
            {vehicle.image_url ? (
              <img src={vehicle.image_url} alt={vehicle.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-500">
                <CarFront size={64} />
              </div>
            )}

            <div className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-slate-700">
              {vehicle.type}
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="heading-display text-3xl font-extrabold text-slate-900 sm:text-4xl">{vehicle.name}</h1>
                <p className="mt-2 max-w-2xl text-slate-600">{vehicle.description || 'No description available.'}</p>
              </div>
              <div className="rounded-2xl bg-slate-900 px-4 py-3 text-center text-white shadow-lg shadow-slate-900/25">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">Per day</p>
                <p className="text-3xl font-extrabold">${vehicle.price_per_day}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="kpi-card">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Availability</p>
                <p className="mt-2 text-lg font-bold text-slate-900">{vehicle.is_available ? 'Ready now' : 'Unavailable'}</p>
              </div>
              <div className="kpi-card">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Upcoming blocked dates</p>
                {bookedDates.length === 0 ? (
                  <p className="mt-2 text-lg font-bold text-emerald-700">No conflicts</p>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm text-slate-700">
                    {bookedDates.slice(0, 3).map((windowItem, index) => (
                      <li key={`${windowItem.start_date}-${windowItem.end_date}-${index}`}>
                        {format(parseISO(windowItem.start_date), 'MMM d')} to {format(parseISO(windowItem.end_date), 'MMM d, yyyy')}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </section>

        <aside className="panel space-y-5 p-6 lg:sticky lg:top-24">
          <h2 className="heading-display text-2xl font-bold text-slate-900">Reserve this vehicle</h2>
          <p className="text-sm text-slate-600">Choose your rental period and confirm instantly.</p>

          <div className="space-y-4">
            <div>
              <label className="label" htmlFor="start-date">
                Start date
              </label>
              <input
                id="start-date"
                type="date"
                min={minDate}
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="label" htmlFor="end-date">
                End date
              </label>
              <input
                id="end-date"
                type="date"
                min={startDate || minDate}
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="input-field"
              />
            </div>
          </div>

          {conflict && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800">
              Selected dates conflict with an existing booking.
            </div>
          )}

          <div className="panel-soft p-4">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-600">
              <CalendarDays size={16} />
              Booking summary
            </div>
            <p className="text-sm text-slate-600">Duration: {totalDays || 0} day(s)</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">${previewTotal || 0}</p>
          </div>

          <button
            type="button"
            onClick={handleBooking}
            disabled={!vehicle.is_available || bookingLoading}
            className="btn-primary w-full"
          >
            {bookingLoading ? 'Booking...' : userId ? 'Confirm Booking' : 'Login to Book'}
          </button>

          {!vehicle.is_available && (
            <p className="text-sm font-semibold text-red-600">This vehicle is currently unavailable.</p>
          )}
        </aside>
      </div>
    </div>
  )
}