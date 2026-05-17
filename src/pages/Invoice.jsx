import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Printer } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { supabase } from '../lib/supabase'

export default function Invoice() {
  const { bookingId } = useParams()
  const [invoice, setInvoice] = useState(null)
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadInvoice() {
      setLoading(true)

      const [{ data: bookingData }, { data: invoiceData }] = await Promise.all([
        supabase.from('bookings').select('*, vehicles(*), profiles(*)').eq('id', bookingId).single(),
        supabase.from('invoices').select('*').eq('booking_id', bookingId).single()
      ])

      if (!active) return

      setBooking(bookingData || null)
      setInvoice(invoiceData || null)
      setLoading(false)
    }

    loadInvoice()

    return () => {
      active = false
    }
  }, [bookingId])

  const issuedDate = useMemo(() => {
    if (!invoice?.generated_at) return format(new Date(), 'PPP')
    return format(parseISO(invoice.generated_at), 'PPP')
  }, [invoice])

  if (loading) {
    return (
      <div className="panel page-enter mx-auto flex max-w-3xl items-center justify-center p-16">
        <Loader2 className="animate-spin text-sky-600" size={34} />
      </div>
    )
  }

  if (!invoice || !booking) {
    return (
      <div className="panel page-enter mx-auto max-w-2xl p-12 text-center">
        <h2 className="heading-display text-2xl font-bold">Invoice not found</h2>
        <p className="mt-2 text-slate-600">No invoice is associated with this booking yet.</p>
      </div>
    )
  }

  const paymentPending = invoice.payment_status !== 'paid'

  return (
    <div className="page-enter space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link to="/my-bookings" className="btn-ghost">
          <ArrowLeft size={16} />
          Back to bookings
        </Link>
        <button type="button" onClick={() => window.print()} className="btn-primary">
          <Printer size={16} />
          Print invoice
        </button>
      </div>

      <article className="panel overflow-hidden print:border-none print:bg-white print:shadow-none">
        <div className="h-2 w-full bg-gradient-to-r from-sky-500 via-cyan-500 to-orange-500" />

        <div className="space-y-8 p-6 sm:p-10">
          <header className="grid gap-6 border-b border-slate-200 pb-8 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">RideFlex</p>
              <h1 className="heading-display mt-2 text-3xl font-extrabold text-slate-900">Invoice</h1>
              <p className="mt-2 text-slate-600">Issued on {issuedDate}</p>
            </div>

            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Invoice no.</p>
              <p className="mt-2 text-xl font-extrabold text-slate-900">{invoice.invoice_number || `INV-${booking.id.substring(0, 8)}`}</p>
              <span className={paymentPending ? 'badge badge-warn mt-3' : 'badge badge-ok mt-3'}>
                {paymentPending ? 'Payment pending' : 'Paid'}
              </span>
            </div>
          </header>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="panel-soft p-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Billed to</p>
              <p className="mt-2 text-lg font-bold text-slate-900">{booking.profiles?.full_name || 'Customer'}</p>
              <p className="mt-1 text-sm text-slate-600">Account ID: {booking.user_id.substring(0, 8)}</p>
            </div>
            <div className="panel-soft p-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Trip window</p>
              <p className="mt-2 text-lg font-bold text-slate-900">{booking.vehicles?.name}</p>
              <p className="mt-1 text-sm text-slate-600">
                {format(parseISO(booking.start_date), 'PPP')} to {format(parseISO(booking.end_date), 'PPP')}
              </p>
            </div>
          </section>

          <section className="table-shell">
            <table className="w-full text-left">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-xs uppercase tracking-[0.16em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-bold sm:px-6">Description</th>
                  <th className="px-4 py-3 text-right font-bold sm:px-6">Rate</th>
                  <th className="px-4 py-3 text-right font-bold sm:px-6">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-4 sm:px-6">
                    <p className="font-semibold text-slate-900">Vehicle rental ({booking.vehicles?.type})</p>
                    <p className="text-sm text-slate-600">{booking.start_date} to {booking.end_date}</p>
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-slate-700 sm:px-6">
                    ${booking.vehicles?.price_per_day}/day
                  </td>
                  <td className="px-4 py-4 text-right text-lg font-extrabold text-slate-900 sm:px-6">${invoice.amount}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="flex justify-end">
            <div className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-slate-50/85 p-4">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal</span>
                <span>${invoice.amount}</span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-xl font-extrabold text-slate-900">
                <span>Total</span>
                <span>${invoice.amount}</span>
              </div>
            </div>
          </section>
        </div>
      </article>
    </div>
  )
}