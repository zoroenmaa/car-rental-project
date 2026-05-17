import { useCallback, useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { supabase } from '../../lib/supabase'

const STATUS_STYLE = {
  confirmed: 'badge badge-ok',
  pending: 'badge badge-warn',
  cancelled: 'badge badge-danger'
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const loadBookings = useCallback(async () => {
    setLoading(true)

    const { data, error } = await supabase
      .from('bookings')
      .select('*, vehicles(*), profiles(*)')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to load bookings', error)
      setBookings([])
    } else {
      setBookings(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBookings()
    }, 0)

    return () => {
      clearTimeout(timer)
    }
  }, [loadBookings])

  async function updateStatus(id, status) {
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id)
    if (error) {
      alert(`Status update failed: ${error.message}`)
      return
    }
    loadBookings()
  }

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
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Booking control</p>
        <h1 className="heading-display mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Manage Bookings</h1>
        <p className="mt-2 text-slate-600">Review all reservations and update status in one place.</p>
      </section>

      <section className="table-shell overflow-x-auto">
        <table className="min-w-[760px] w-full text-left">
          <thead className="border-b border-slate-200 bg-slate-50/85 text-xs uppercase tracking-[0.16em] text-slate-500">
            <tr>
              <th className="px-4 py-3 font-bold sm:px-6">Customer / Vehicle</th>
              <th className="px-4 py-3 font-bold sm:px-6">Dates</th>
              <th className="px-4 py-3 font-bold sm:px-6">Status</th>
              <th className="px-4 py-3 text-right font-bold sm:px-6">Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id} className="border-b border-slate-100 text-sm">
                <td className="px-4 py-4 sm:px-6">
                  <p className="heading-display text-lg font-bold text-slate-900">{booking.vehicles?.name || 'Vehicle'}</p>
                  <p className="text-slate-600">{booking.profiles?.full_name || 'Unknown customer'}</p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                    Booking #{booking.id.substring(0, 8)}
                  </p>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <p className="font-semibold text-slate-700">
                    {format(parseISO(booking.start_date), 'MMM d, yyyy')} to {format(parseISO(booking.end_date), 'MMM d, yyyy')}
                  </p>
                  <p className="mt-1 text-slate-600">${booking.total_price}</p>
                </td>
                <td className="px-4 py-4 sm:px-6">
                  <span className={STATUS_STYLE[booking.status] || 'badge badge-warn'}>{booking.status}</span>
                </td>
                <td className="px-4 py-4 text-right sm:px-6">
                  <select
                    value={booking.status}
                    onChange={(event) => updateStatus(booking.id, event.target.value)}
                    className="select-field inline-flex max-w-[9rem]"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}

            {bookings.length === 0 && (
              <tr>
                <td colSpan="4" className="px-6 py-10 text-center text-slate-600">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  )
}
