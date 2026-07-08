import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, FileText, FileCheck, CreditCard, Download, ExternalLink } from 'lucide-react'
import { bookingService } from '../../services/booking.service'
import StatusBadge from '../../components/Common/StatusBadge'
import { formatPKR, formatDate, INSTALLMENT_STATUS_COLORS } from '../../utils/format'
import clsx from 'clsx'

export default function BookingDetail() {
  const { id } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState('')

  const load = () => {
    bookingService.getById(id).then(r => setBooking(r.data.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const issueTF = async () => {
    if (!confirm('Issue Temporary File for this booking?')) return
    setActionLoading('tf')
    try {
      await bookingService.issueTempFile(id)
      toast.success('Temporary File issued!'); load()
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setActionLoading('') }
  }

  const issueBF = async () => {
    if (!confirm('Issue Builder File? Plot will be marked as SOLD.')) return
    setActionLoading('bf')
    try {
      await bookingService.issueBuilderFile(id)
      toast.success('Builder File issued! Plot marked as sold.'); load()
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') }
    finally { setActionLoading('') }
  }

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"/></div>
  if (!booking) return <div className="text-center py-20 text-gray-400">Booking not found</div>

  const totalPaid = parseFloat(booking.total_paid) || 0
  const remaining = parseFloat(booking.full_price) - totalPaid
  const paidPct = Math.min(100, (totalPaid / parseFloat(booking.full_price)) * 100)

  const hasTF = booking.installments?.length > 0 // proxy: if installments exist, booking was properly created
  const installments = booking.installments || []
  const apiBase = '/api'

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/bookings" className="btn-secondary btn-sm"><ArrowLeft size={14}/></Link>
        <div className="flex-1">
          <h2 className="page-title">Booking #{booking.id}</h2>
          <p className="text-gray-400 text-sm">{booking.project_name} — {booking.block_name} / Plot {booking.plot_number}</p>
        </div>
        <StatusBadge status={booking.status}/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Customer & Plot */}
          <div className="card grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">Customer</p>
              <p className="font-bold text-gray-900">{booking.customer_name}</p>
              <p className="text-sm text-gray-500">{booking.father_husband_name}</p>
              <p className="text-sm font-mono text-gray-500 mt-1">{booking.customer_cnic}</p>
              <p className="text-sm text-gray-500">{booking.customer_phone}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">Plot Details</p>
              <p className="font-bold text-gray-900">{booking.project_name}</p>
              <p className="text-sm text-gray-500">{booking.block_name} / Plot {booking.plot_number}</p>
              <p className="text-sm text-gray-500">{booking.size} {booking.size_unit} — {booking.plot_type}</p>
              {booking.corner_plot == 1 && <span className="badge bg-amber-100 text-amber-700 mt-1">Corner Plot</span>}
            </div>
          </div>

          {/* Financial Summary */}
          <div className="card">
            <p className="text-xs text-gray-400 mb-3 font-medium uppercase tracking-wide">Financial Summary</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {[
                { label:'Full Price', val: formatPKR(booking.full_price) },
                { label:'Advance', val: formatPKR(booking.advance_amount) },
                { label:'Total Paid', val: formatPKR(totalPaid), bold: true },
                { label:'Remaining', val: formatPKR(remaining), bold: true },
              ].map(f => (
                <div key={f.label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className="text-xs text-gray-400">{f.label}</p>
                  <p className={clsx('text-sm mt-0.5', f.bold ? 'font-bold text-gray-900' : 'font-medium text-gray-700')}>{f.val}</p>
                </div>
              ))}
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <div className="bg-primary-600 h-2 rounded-full transition-all" style={{ width: `${paidPct}%` }}/>
            </div>
            <p className="text-xs text-gray-400 mt-1">{paidPct.toFixed(1)}% paid</p>
            {booking.total_installments > 0 && (
              <p className="text-sm text-gray-500 mt-2">{booking.total_installments} installments × {formatPKR(booking.monthly_amount)}/month</p>
            )}
          </div>

          {/* Installments */}
          {installments.length > 0 && (
            <div className="card">
              <p className="text-xs text-gray-400 mb-3 font-medium uppercase tracking-wide">Installment Schedule</p>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead><tr><th>#</th><th>Due Date</th><th>Amount</th><th>Status</th></tr></thead>
                  <tbody>
                    {installments.map(i => (
                      <tr key={i.id}>
                        <td>{i.installment_number}</td>
                        <td>{formatDate(i.due_date)}</td>
                        <td>{formatPKR(i.amount)}</td>
                        <td><span className={clsx('badge', INSTALLMENT_STATUS_COLORS[i.status] || 'bg-gray-100 text-gray-600')}>{i.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="space-y-4">
          <div className="card space-y-3">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Document Actions</p>
            <button onClick={issueTF} disabled={actionLoading==='tf'} className="btn-secondary w-full justify-start gap-3">
              <FileText size={16} className="text-blue-500"/>
              <div className="text-left">
                <div className="text-sm font-medium">{actionLoading==='tf'?'Issuing...':'Issue Temp File'}</div>
                <div className="text-xs text-gray-400">Allotment Letter</div>
              </div>
            </button>
            <a href={`${apiBase}/bookings/${id}/temporary-file/download`} target="_blank" rel="noreferrer" className="btn-secondary w-full justify-start gap-3 flex items-center">
              <Download size={16} className="text-blue-400"/>
              <div className="text-left"><div className="text-sm font-medium">Download Temp File</div></div>
            </a>
            <button onClick={issueBF} disabled={actionLoading==='bf'} className="btn-secondary w-full justify-start gap-3">
              <FileCheck size={16} className="text-emerald-500"/>
              <div className="text-left">
                <div className="text-sm font-medium">{actionLoading==='bf'?'Issuing...':'Issue Builder File'}</div>
                <div className="text-xs text-gray-400">Official Ownership Record</div>
              </div>
            </button>
            <a href={`${apiBase}/bookings/${id}/builder-file/download`} target="_blank" rel="noreferrer" className="btn-secondary w-full justify-start gap-3 flex items-center">
              <Download size={16} className="text-emerald-400"/>
              <div className="text-left"><div className="text-sm font-medium">Download Builder File</div></div>
            </a>
            <Link to="/payments/new" state={{ booking_id: id }} className="btn-primary w-full justify-start gap-3">
              <CreditCard size={16}/>
              <div className="text-left"><div className="text-sm font-medium">Record Payment</div></div>
            </Link>
          </div>

          <div className="card space-y-2 text-sm">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Booking Info</p>
            <div className="flex justify-between"><span className="text-gray-500">Sale Date</span><span className="font-medium">{formatDate(booking.sale_date)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Agent</span><span className="font-medium">{booking.sale_agent || '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Advance Mode</span><span className="font-medium capitalize">{booking.advance_mode?.replace('_',' ')}</span></div>
            {booking.advance_reference && <div className="flex justify-between"><span className="text-gray-500">Reference</span><span className="font-medium">{booking.advance_reference}</span></div>}
          </div>
        </div>
      </div>
    </div>
  )
}
