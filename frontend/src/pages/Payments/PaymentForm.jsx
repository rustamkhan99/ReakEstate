import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, Download } from 'lucide-react'
import { paymentService } from '../../services/payment.service'
import { bookingService } from '../../services/booking.service'
import { customerService } from '../../services/customer.service'
import { formatPKR, formatDate } from '../../utils/format'

export default function PaymentForm() {
  const { state } = useLocation()
  const [form, setForm] = useState({
    booking_id: state?.booking_id || '',
    installment_id: '',
    payment_date: new Date().toISOString().split('T')[0],
    amount_paid: '',
    payment_mode: 'cash',
    reference_number: '',
    late_fee: '',
    received_by: '',
    remarks: ''
  })
  const [bookings, setBookings] = useState([])
  const [booking, setBooking] = useState(null)
  const [installments, setInstallments] = useState([])
  const [loading, setLoading] = useState(false)
  const [savedPayment, setSavedPayment] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    // Load all active bookings for dropdown
    bookingService.getAll({ status: 'active' }).then(r => setBookings(r.data.data))
  }, [])

  useEffect(() => {
    if (form.booking_id) {
      bookingService.getById(form.booking_id).then(r => {
        setBooking(r.data.data)
        setInstallments(r.data.data.installments || [])
        // Auto-fill next due installment amount
        const next = r.data.data.installments?.find(i => ['pending','partial','overdue'].includes(i.status))
        if (next) {
          setForm(p => ({ ...p, installment_id: next.id, amount_paid: next.amount }))
        }
      })
    }
  }, [form.booking_id])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await paymentService.create(form)
      toast.success('Payment recorded!')
      setSavedPayment(res.data.data)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to record payment')
    } finally { setLoading(false) }
  }

  if (savedPayment) {
    return (
      <div className="max-w-md mx-auto text-center space-y-6 py-12">
        <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
          <Save className="w-7 h-7 text-emerald-600"/>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payment Recorded!</h2>
          <p className="text-gray-500 mt-2">Receipt #{savedPayment.receipt_number}</p>
          <p className="text-3xl font-bold text-primary-600 mt-2">{formatPKR(savedPayment.amount_paid)}</p>
        </div>
        <div className="flex flex-col gap-3">
          <a href={`/api/payments/${savedPayment.id}/receipt/download`} target="_blank" rel="noreferrer" className="btn-primary justify-center">
            <Download size={16}/>Download Receipt PDF
          </a>
          <button onClick={() => { setSavedPayment(null); setForm(p => ({ ...p, amount_paid: '', reference_number: '', remarks: '' })) }} className="btn-secondary justify-center">
            Record Another Payment
          </button>
          <Link to={`/bookings/${form.booking_id}`} className="btn-secondary justify-center">View Booking</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/payments" className="btn-secondary btn-sm"><ArrowLeft size={14}/></Link>
        <h2 className="page-title">Record Payment</h2>
      </div>

      <form onSubmit={handle} className="space-y-5">
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Select Booking</h3>
          <div className="form-group">
            <label className="label">Booking *</label>
            <select className="input" required value={form.booking_id} onChange={e=>set('booking_id',e.target.value)}>
              <option value="">Select booking</option>
              {bookings.map(b=><option key={b.id} value={b.id}>#{b.id} — {b.customer_name} / {b.project_name} Plot {b.plot_number}</option>)}
            </select>
          </div>

          {booking && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-sm">
              <p className="font-medium text-blue-800">{booking.customer_name}</p>
              <p className="text-blue-600 text-xs mt-0.5">
                Balance: {formatPKR(parseFloat(booking.remaining_amount) - parseFloat(booking.total_paid || 0))}
              </p>
            </div>
          )}

          {installments.length > 0 && (
            <div className="form-group">
              <label className="label">Installment</label>
              <select className="input" value={form.installment_id} onChange={e=>{
                set('installment_id', e.target.value)
                const inst = installments.find(i=>i.id==e.target.value)
                if (inst) set('amount_paid', inst.amount)
              }}>
                <option value="">Auto (next due)</option>
                {installments.filter(i=>i.status!=='paid').map(i=>(
                  <option key={i.id} value={i.id}>#{i.installment_number} — {formatDate(i.due_date)} — {formatPKR(i.amount)} ({i.status})</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Payment Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Amount Paid (PKR) *</label>
              <input className="input" type="number" required step="0.01" value={form.amount_paid} onChange={e=>set('amount_paid',e.target.value)} placeholder="50000"/>
            </div>
            <div className="form-group">
              <label className="label">Payment Date *</label>
              <input className="input" type="date" required value={form.payment_date} onChange={e=>set('payment_date',e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="label">Payment Mode</label>
              <select className="input" value={form.payment_mode} onChange={e=>set('payment_mode',e.target.value)}>
                <option value="cash">Cash</option>
                <option value="cheque">Cheque</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="online">Online</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Reference / Cheque No.</label>
              <input className="input" value={form.reference_number} onChange={e=>set('reference_number',e.target.value)}/>
            </div>
            <div className="form-group">
              <label className="label">Late Fee (PKR)</label>
              <input className="input" type="number" value={form.late_fee} onChange={e=>set('late_fee',e.target.value)} placeholder="0"/>
            </div>
            <div className="form-group">
              <label className="label">Received By</label>
              <input className="input" value={form.received_by} onChange={e=>set('received_by',e.target.value)} placeholder="Staff name"/>
            </div>
            <div className="sm:col-span-2 form-group">
              <label className="label">Remarks</label>
              <input className="input" value={form.remarks} onChange={e=>set('remarks',e.target.value)}/>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary btn-lg">
            <Save size={16}/>{loading?'Saving...':'Record Payment'}
          </button>
          <Link to="/payments" className="btn-secondary btn-lg">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
