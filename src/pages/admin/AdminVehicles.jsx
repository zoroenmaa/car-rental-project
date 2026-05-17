import { useCallback, useEffect, useState } from 'react'
import { CarFront, Image as ImageIcon, Loader2, Plus, Trash2, UploadCloud } from 'lucide-react'
import { supabase } from '../../lib/supabase'

export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [file, setFile] = useState(null)
  const [formData, setFormData] = useState({ name: '', type: 'Car', price_per_day: '', description: '' })
  const [uploading, setUploading] = useState(false)

  const loadVehicles = useCallback(async () => {
    setLoading(true)

    const { data, error } = await supabase.from('vehicles').select('*').order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to load vehicles', error)
      setVehicles([])
    } else {
      setVehicles(data || [])
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      loadVehicles()
    }, 0)

    return () => {
      clearTimeout(timer)
    }
  }, [loadVehicles])

  async function handleDelete(vehicleId) {
    if (!window.confirm('Delete this vehicle from fleet?')) return

    const { error } = await supabase.from('vehicles').delete().eq('id', vehicleId)
    if (error) {
      alert(`Delete failed: ${error.message}`)
      return
    }

    loadVehicles()
  }

  async function handleAdd(event) {
    event.preventDefault()
    setUploading(true)

    let imageUrl = null

    if (file) {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`

      const { error: uploadError } = await supabase.storage.from('vehicles').upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

      if (uploadError) {
        alert(`Image upload failed: ${uploadError.message}`)
        setUploading(false)
        return
      }

      const { data } = supabase.storage.from('vehicles').getPublicUrl(fileName)
      imageUrl = data.publicUrl
    }

    const { error: insertError } = await supabase.from('vehicles').insert([
      {
        name: formData.name,
        type: formData.type,
        price_per_day: parseFloat(formData.price_per_day),
        description: formData.description,
        image_url: imageUrl
      }
    ])

    if (insertError) {
      alert(`Create failed: ${insertError.message}`)
      setUploading(false)
      return
    }

    setFormData({ name: '', type: 'Car', price_per_day: '', description: '' })
    setFile(null)
    setAdding(false)
    setUploading(false)
    loadVehicles()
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
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Fleet workspace</p>
            <h1 className="heading-display mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Vehicle Management</h1>
            <p className="mt-2 text-slate-600">Control every listing from one operational panel.</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="kpi-card">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Total vehicles</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{vehicles.length}</p>
            </div>
            <button type="button" onClick={() => setAdding((value) => !value)} className="btn-primary">
              <Plus size={16} />
              {adding ? 'Close form' : 'Add vehicle'}
            </button>
          </div>
        </div>
      </section>

      {adding && (
        <section className="panel p-6 sm:p-8">
          <h2 className="heading-display text-2xl font-bold text-slate-900">Create new vehicle</h2>

          <form onSubmit={handleAdd} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="vehicle-name">
                Name / model
              </label>
              <input
                id="vehicle-name"
                required
                value={formData.name}
                onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                className="input-field"
                placeholder="Tesla Model 3"
              />
            </div>

            <div>
              <label className="label" htmlFor="vehicle-type">
                Type
              </label>
              <select
                id="vehicle-type"
                value={formData.type}
                onChange={(event) => setFormData({ ...formData, type: event.target.value })}
                className="select-field"
              >
                <option>Car</option>
                <option>SUV</option>
                <option>Bike</option>
              </select>
            </div>

            <div>
              <label className="label" htmlFor="vehicle-price">
                Price per day
              </label>
              <input
                id="vehicle-price"
                required
                type="number"
                min="0"
                step="0.01"
                value={formData.price_per_day}
                onChange={(event) => setFormData({ ...formData, price_per_day: event.target.value })}
                className="input-field"
                placeholder="99.00"
              />
            </div>

            <div>
              <label className="label" htmlFor="vehicle-image">
                Image
              </label>
              <label htmlFor="vehicle-image" className="input-field flex cursor-pointer items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-sm text-slate-600">
                  <ImageIcon size={16} />
                  {file ? file.name : 'Choose image file'}
                </span>
                <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">Browse</span>
              </label>
              <input
                id="vehicle-image"
                type="file"
                accept="image/*"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                className="hidden"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="vehicle-description">
                Description
              </label>
              <textarea
                id="vehicle-description"
                value={formData.description}
                onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                className="textarea-field"
                placeholder="Feature highlights and specifications"
              />
            </div>

            <div className="sm:col-span-2">
              <button type="submit" disabled={uploading} className="btn-primary">
                {uploading ? <Loader2 className="animate-spin" size={16} /> : <UploadCloud size={16} />}
                {uploading ? 'Saving...' : 'Save vehicle'}
              </button>
            </div>
          </form>
        </section>
      )}

      {vehicles.length === 0 ? (
        <section className="panel p-12 text-center">
          <CarFront className="mx-auto mb-4 text-slate-400" size={42} />
          <h2 className="heading-display text-2xl font-bold">No vehicles available</h2>
          <p className="mt-2 text-slate-600">Add your first vehicle to start accepting bookings.</p>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
            <article key={vehicle.id} className="panel-soft overflow-hidden">
              <div className="aspect-[16/10] bg-slate-200">
                {vehicle.image_url ? (
                  <img src={vehicle.image_url} alt={vehicle.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-500">
                    <CarFront size={40} />
                  </div>
                )}
              </div>

              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="heading-display text-xl font-bold text-slate-900">{vehicle.name}</h3>
                  <span className="rounded-full bg-slate-900 px-2.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-white">
                    {vehicle.type}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{vehicle.description || 'No description available.'}</p>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-extrabold text-slate-900">${vehicle.price_per_day}</p>
                  <button type="button" onClick={() => handleDelete(vehicle.id)} className="btn-ghost text-red-600">
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  )
}
