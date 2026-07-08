import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Download } from 'lucide-react'
import { paymentService } from '../../services/payment.service'
import { formatPKR, formatDate } from '../../utils/format'

export default function PaymentHistory() {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    paymentService.getAll().then(r => setPayments(r.data.data)).finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Payment History</h2>
          <p className="text-gray-500 text-sm mt-1">{payments.length} records</p>
        </div>
        <Link to="/payments/new" className="btn-primary"><Plus size={16}/>Record Payment</Link>
      </div>

      <div className="table-container bg-white">
        <table className="table">
          <thead>
            <tr><th>Receipt #</th><th>Customer</th><th>Plot</th><th>Date</th><th>Amount</th><th>Mode</th><th>Action</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" className="text-center py-12"><div className="w-6 h-6 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"/></td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan="7" className="text-center py-12 text-gray-400">No payments yet</td></tr>
            ) : payments.map(p => (
              <tr key={p.id}>
                <td className="font-mono text-primary-600 font-medium">{p.receipt_number}</td>
                <td>{p.customer_name}</td>
                <td>{p.project_name} / {p.plot_number}</td>
                <td>{formatDate(p.payment_date)}</td>
                <td className="font-bold">{formatPKR(p.amount_paid)}</td>
                <td className="capitalize">{p.payment_mode?.replace('_',' ')}</td>
                <td>
                  <a href={`/api/payments/${p.id}/receipt/download`} target="_blank" rel="noreferrer" className="btn-secondary btn-sm gap-1.5">
                    <Download size={12}/>Receipt
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
