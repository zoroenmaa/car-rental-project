import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CarFront, Filter, Sparkles } from 'lucide-react'
import heroImage from '../assets/hero.png'
import { supabase } from '../lib/supabase'

const FILTERS = ['All', 'Car', 'SUV', 'Bike']

export default function Home() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    let active = true

    async function loadVehicles() {
      setLoading(true)
      const { data, error } = await supabase
        .from('vehicles')
        .select('*')
        .order('created_at', { ascending: false })

      if (!active) return

      if (error) {
        console.error('Failed to load vehicles', error)
        setVehicles([])
      } else {
        setVehicles(data || [])
      }

      setLoading(false)
    }

    loadVehicles()

    return () => {
      active = false
    }
  }, [])

  const filteredVehicles = useMemo(() => {
    if (filter === 'All') return vehicles
    return vehicles.filter((vehicle) => vehicle.type === filter)
  }, [filter, vehicles])

  const stats = useMemo(() => {
    const available = vehicles.filter((vehicle) => vehicle.is_available).length
    const avgPrice = vehicles.length
      ? Math.round(vehicles.reduce((sum, vehicle) => sum + Number(vehicle.price_per_day || 0), 0) / vehicles.length)
      : 0

    return {
      total: vehicles.length,
      available,
      avgPrice
    }
  }, [vehicles])

  return (
    <div className="page-enter space-y-8">
      <section className="panel relative overflow-hidden p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-orange-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-60 w-60 rounded-full bg-cyan-200/45 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-sky-700">
              <Sparkles size={14} />
              Fresh fleet arrival
            </p>

            <div>
              <h1 className="heading-display text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl">
                Find your next ride in minutes.
              </h1>
              <p className="mt-3 max-w-xl text-base text-slate-600 sm:text-lg">
                Explore premium cars, adventure SUVs, and city bikes from one clean dashboard.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="kpi-card">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Fleet size</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">{stats.total}</p>
              </div>
              <div className="kpi-card">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Available now</p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-700">{stats.available}</p>
              </div>
              <div className="kpi-card">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Average daily</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">${stats.avgPrice}</p>
              </div>
            </div>
          </div>

          <div className="relative hidden items-end justify-center lg:flex">
            <img
              src={heroImage}
              alt="Featured vehicle"
              className="h-full max-h-[20rem] w-full rounded-3xl object-cover object-center shadow-2xl shadow-slate-900/15"
            />
          </div>
        </div>
      </section>

      <section className="panel-soft flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
          <Filter size={16} />
          Browse by vehicle type
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map((type) => {
            const selected = filter === type
            return (
              <button
                key={type}
                type="button"
                onClick={() => setFilter(type)}
                className={[
                  'rounded-full px-4 py-2 text-sm font-semibold transition',
                  selected
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900'
                ].join(' ')}
              >
                {type}
              </button>
            )
          })}
        </div>
      </section>

      {loading ? (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div key={item} className="panel-soft h-72 animate-pulse" />
          ))}
        </section>
      ) : filteredVehicles.length === 0 ? (
        <section className="panel p-12 text-center">
          <CarFront className="mx-auto mb-4 text-slate-400" size={44} />
          <h2 className="heading-display text-2xl font-bold">No vehicles match this filter</h2>
          <p className="mt-2 text-slate-600">Try another category or come back after inventory updates.</p>
        </section>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredVehicles.map((vehicle) => (
            <Link key={vehicle.id} to={`/vehicle/${vehicle.id}`} className="panel-soft group overflow-hidden transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
                {vehicle.image_url ? (
                  <img
                    src={vehicle.image_url}
                    alt={vehicle.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-500">
                    <CarFront size={42} />
                  </div>
                )}

                <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-slate-700">
                  {vehicle.type || 'Vehicle'}
                </div>

                {!vehicle.is_available && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/45">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-900">
                      Unavailable
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-3 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="heading-display text-xl font-bold text-slate-900">{vehicle.name}</h3>
                  <p className="text-right text-2xl font-extrabold text-slate-900">${vehicle.price_per_day}</p>
                </div>
                <p className="line-clamp-2 text-sm text-slate-600">{vehicle.description || 'Ready for your next trip.'}</p>
                <div className="flex items-center justify-between text-sm font-semibold text-slate-600">
                  <span>{vehicle.is_available ? 'Ready to book' : 'Temporarily unavailable'}</span>
                  <span className="text-sky-700 group-hover:underline">Open details</span>
                </div>
              </div>
            </Link>
          ))}
        </section>
      )}
    </div>
  )
}