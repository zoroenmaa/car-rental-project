import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@clerk/react'
import { CalendarDays, CarFront, FileText, Loader2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { supabase } from '../lib/supabase'

const STATUS_STYLE = {
  confirmed: 'badge badge-ok',
  pending: 'badge badge-warn',
  cancelled: 'badge badge-danger'
}

export default function MyBookings() {
  const { userId } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadBookings() {
      if (!userId) {
        if (active) setLoading(false)
        return
      }

      setLoading(true)

      const { data, error } = await supabase
        .from('bookings')
        .select('*, vehicles(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) {
        console.error('Failed to load bookings', error)
        setBookings([])
      } else {
        setBookings(data || [])
      }

      setLoading(false)
    }

    loadBookings()

    return () => {
      active = false
    }
  }, [userId])

  const totalSpend = useMemo(
    () => bookings.reduce((sum, booking) => sum + Number(booking.total_price || 0), 0),
    [bookings]
  )

  if (loading) {
    return (
      <div className="panel page-enter mx-auto flex max-w-3xl items-center justify-center p-16">
        <Loader2 className="animate-spin text-sky-600" size={34} />
      </div>
    )
  }

  return (
    <div className="page-enter space-y-6">
      <section className="panel p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Traveler portal</p>
            <h1 className="heading-display mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">My Bookings</h1>
            <p className="mt-2 text-slate-600">Track every confirmed, pending, or cancelled reservation from one place.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="kpi-card min-w-[8.5rem]">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Trips</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{bookings.length}</p>
            </div>
            <div className="kpi-card min-w-[8.5rem]">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Total spend</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">${totalSpend}</p>
            </div>
          </div>
        </div>
      </section>

      {bookings.length === 0 ? (
        <section className="panel p-12 text-center">
          <CarFront className="mx-auto mb-4 text-slate-400" size={42} />
          <h2 className="heading-display text-2xl font-bold">No bookings yet</h2>
          <p className="mt-2 text-slate-600">Your upcoming rentals will appear here as soon as you reserve a vehicle.</p>
          <Link to="/" className="btn-primary mt-6">
            Browse vehicles
          </Link>
        </section>
      ) : (
        <section className="space-y-4">
          {bookings.map((booking) => (
            <article key={booking.id} className="panel-soft overflow-hidden p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-20 overflow-hidden rounded-xl bg-slate-200">
                    {booking.vehicles?.image_url ? (
                      <img
                        src={booking.vehicles.image_url}
                        alt={booking.vehicles?.name || 'Vehicle'}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-500">
                        <CarFront size={24} />
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="heading-display text-xl font-bold text-slate-900">{booking.vehicles?.name || 'Vehicle'}</h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-600">
                      <CalendarDays size={14} />
                      {format(parseISO(booking.start_date), 'MMM d, yyyy')} to{' '}
                      {format(parseISO(booking.end_date), 'MMM d, yyyy')}
                    </p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      Booking #{booking.id.substring(0, 8)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className={STATUS_STYLE[booking.status] || 'badge badge-warn'}>{booking.status}</span>
                  <span className="rounded-lg bg-white px-3 py-1.5 text-lg font-extrabold text-slate-900 ring-1 ring-slate-200">
                    ${booking.total_price}
                  </span>
                  <Link to={`/invoice/${booking.id}`} className="btn-ghost" title="View invoice">
                    <FileText size={16} />
                    Invoice
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}