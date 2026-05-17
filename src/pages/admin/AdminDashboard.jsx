import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CarFront, CalendarDays, DollarSign, LineChart } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
  const [stats, setStats] = useState({ vehicles: 0, bookings: 0, revenue: 0 })

  useEffect(() => {
    let active = true

    async function loadStats() {
      const [{ count: vehicleCount }, { data: bookingRows }] = await Promise.all([
        supabase.from('vehicles').select('*', { count: 'exact', head: true }),
        supabase.from('bookings').select('total_price')
      ])

      if (!active) return

      const rows = bookingRows || []
      const revenue = rows.reduce((sum, row) => sum + Number(row.total_price || 0), 0)

      setStats({
        vehicles: vehicleCount || 0,
        bookings: rows.length,
        revenue
      })
    }

    loadStats()

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="page-enter space-y-7">
      <section className="panel p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Operations center</p>
        <h1 className="heading-display mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Admin Dashboard</h1>
        <p className="mt-2 max-w-3xl text-slate-600">Monitor fleet inventory, booking activity, and revenue in real time.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="panel-soft p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Fleet size</p>
            <span className="rounded-xl bg-sky-100 p-2 text-sky-700">
              <CarFront size={16} />
            </span>
          </div>
          <p className="mt-4 text-4xl font-extrabold text-slate-900">{stats.vehicles}</p>
        </article>

        <article className="panel-soft p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Bookings</p>
            <span className="rounded-xl bg-amber-100 p-2 text-amber-700">
              <CalendarDays size={16} />
            </span>
          </div>
          <p className="mt-4 text-4xl font-extrabold text-slate-900">{stats.bookings}</p>
        </article>

        <article className="panel-soft p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">Revenue</p>
            <span className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
              <DollarSign size={16} />
            </span>
          </div>
          <p className="mt-4 text-4xl font-extrabold text-slate-900">${stats.revenue}</p>
        </article>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Link to="/admin/vehicles" className="panel-soft group p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Fleet control</p>
              <h2 className="heading-display mt-2 text-2xl font-extrabold text-slate-900">Manage vehicles</h2>
              <p className="mt-2 text-sm text-slate-600">Add new inventory, update details, and remove entries.</p>
            </div>
            <ArrowRight className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-slate-700" size={22} />
          </div>
        </Link>

        <Link to="/admin/bookings" className="panel-soft group p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Booking ops</p>
              <h2 className="heading-display mt-2 text-2xl font-extrabold text-slate-900">Manage bookings</h2>
              <p className="mt-2 text-sm text-slate-600">Review all reservations and adjust status quickly.</p>
            </div>
            <LineChart className="text-slate-400 transition group-hover:text-slate-700" size={22} />
          </div>
        </Link>
      </section>
    </div>
  )
}