import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { bookingService } from '../../services/booking.service'
import StatusBadge from '../../components/Common/StatusBadge'
import { formatPKR, formatDate } from '../../utils/format'

export default function BookingList() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  const load = (status='') => {
    setLoading(true)
    const params = status ? { status } : {}
    bookingService.getAll(params).then(r => setBookings(r.data.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">All Bookings</h2>
          <p className="text-gray-500 text-sm mt-1">{bookings.length} total</p>
        </div>
        <Link to="/bookings/new" className="btn-primary"><Plus size={16}/>New Booking</Link>
      </div>

      <div className="flex gap-2">
        {['','active','completed','cancelled'].map(s => (
          <button key={s} onClick={() => { setFilter(s); load(s) }}
            className={`btn btn-sm ${filter===s?'btn-primary':'btn-secondary'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="table-container bg-white">
        <table className="table">
          <thead>
            <tr><th>Customer</th><th>Project / Plot</th><th>Sale Date</th><th>Full Price</th><th>Advance</th><th>Installments</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="8" className="text-center py-12"><div className="w-6 h-6 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"/></td></tr>
            ) : bookings.length === 0 ? (
              <tr><td colSpan="8" className="text-center py-12 text-gray-400">No bookings found</td></tr>
            ) : bookings.map(b => (
              <tr key={b.id}>
                <td>
                  <div className="font-medium text-gray-900">{b.customer_name}</div>
                  <div className="text-xs text-gray-400 font-mono">{b.customer_cnic}</div>
                </td>
                <td>
                  <div className="text-sm font-medium">{b.project_name}</div>
                  <div className="text-xs text-gray-400">{b.block_name} / Plot {b.plot_number}</div>
                </td>
                <td>{formatDate(b.sale_date)}</td>
                <td className="font-semibold">{formatPKR(b.full_price)}</td>
                <td>{formatPKR(b.advance_amount)}</td>
                <td>{b.total_installments > 0 ? `${b.total_installments} × ${formatPKR(b.monthly_amount)}` : 'Cash'}</td>
                <td><StatusBadge status={b.status}/></td>
                <td><Link to={`/bookings/${b.id}`} className="btn-secondary btn-sm">View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
