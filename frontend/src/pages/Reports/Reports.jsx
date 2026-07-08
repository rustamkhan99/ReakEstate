import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { reportService } from '../../services/report.service'
import { formatPKR, formatDate } from '../../utils/format'
import StatusBadge from '../../components/Common/StatusBadge'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import clsx from 'clsx'

const TABS = [
  { key: 'plots', label: 'Plot Status' },
  { key: 'sales', label: 'Sales Report' },
  { key: 'ledger', label: 'Customer Ledger' },
  { key: 'due', label: 'Installment Due' },
  { key: 'revenue', label: 'Revenue' },
]

export default function Reports() {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'plots'
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [filters, setFilters] = useState({})

  const load = () => {
    setLoading(true); setData(null)
    const p = { ...filters }
    const loaders = {
      plots:   () => reportService.plots(p),
      sales:   () => reportService.sales(p),
      ledger:  () => p.customer_id ? reportService.ledger(p.customer_id) : Promise.resolve({ data: { data: null } }),
      due:     () => reportService.installmentsDue(p),
      revenue: () => reportService.revenue(),
    }
    ;(loaders[tab] || loaders.plots)().then(r => setData(r.data.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [tab])

  const setTab = (t) => { setParams({ tab: t }); setData(null); setFilters({}) }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h2 className="page-title">Reports</h2>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={clsx('btn btn-sm', tab===t.key ? 'btn-primary' : 'btn-secondary')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Plots */}
      {tab === 'plots' && (
        <div>
          <div className="flex flex-wrap gap-3 mb-4">
            <select className="input w-auto" onChange={e => setFilters(p=>({...p,status:e.target.value}))}>
              <option value="">All Statuses</option>
              {['available','booked','sold','on_hold','reserved'].map(s=><option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={load} className="btn-primary btn-sm">Apply</button>
          </div>
          {loading ? <Loader/> : (
            <div className="table-container bg-white">
              <table className="table">
                <thead><tr><th>Plot #</th><th>Block</th><th>Project</th><th>Type</th><th>Size</th><th>Price</th><th>Status</th></tr></thead>
                <tbody>
                  {(data||[]).map(p=>(
                    <tr key={p.id}>
                      <td className="font-medium">{p.plot_number}</td>
                      <td>{p.block_name}</td>
                      <td>{p.project_name}</td>
                      <td className="capitalize">{p.plot_type?.replace('_',' ')}</td>
                      <td>{p.size} {p.size_unit}</td>
                      <td>{formatPKR(p.full_price)}</td>
                      <td><StatusBadge status={p.status}/></td>
                    </tr>
                  ))}
                  {!loading && (!data||!data.length) && <tr><td colSpan="7" className="text-center py-8 text-gray-400">No data</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Sales */}
      {tab === 'sales' && (
        <div>
          <div className="flex flex-wrap gap-3 mb-4">
            <input type="date" className="input w-auto" placeholder="From" onChange={e=>setFilters(p=>({...p,from:e.target.value}))}/>
            <input type="date" className="input w-auto" placeholder="To" onChange={e=>setFilters(p=>({...p,to:e.target.value}))}/>
            <button onClick={load} className="btn-primary btn-sm">Apply</button>
          </div>
          {loading ? <Loader/> : (
            <>
              {data?.total_revenue != null && (
                <div className="card mb-4">
                  <p className="text-gray-500 text-sm">Total Revenue</p>
                  <p className="text-3xl font-bold text-primary-600">{formatPKR(data.total_revenue)}</p>
                </div>
              )}
              <div className="table-container bg-white">
                <table className="table">
                  <thead><tr><th>Customer</th><th>Project / Plot</th><th>Date</th><th>Price</th><th>Advance</th><th>Status</th></tr></thead>
                  <tbody>
                    {(data?.bookings||[]).map(b=>(
                      <tr key={b.id}>
                        <td>{b.customer_name}</td>
                        <td>{b.project_name} / {b.plot_number}</td>
                        <td>{formatDate(b.sale_date)}</td>
                        <td className="font-bold">{formatPKR(b.full_price)}</td>
                        <td>{formatPKR(b.advance_amount)}</td>
                        <td><StatusBadge status={b.status}/></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* Due Installments */}
      {tab === 'due' && (
        <div>
          {loading ? <Loader/> : (
            <div className="table-container bg-white">
              <table className="table">
                <thead><tr><th>Customer</th><th>Phone</th><th>Plot</th><th>Installment #</th><th>Due Date</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {(data||[]).map(i=>(
                    <tr key={i.id}>
                      <td>{i.customer_name}</td>
                      <td>{i.phone_primary}</td>
                      <td>{i.project_name} / {i.plot_number}</td>
                      <td>#{i.installment_number}</td>
                      <td>{formatDate(i.due_date)}</td>
                      <td className="font-bold">{formatPKR(i.amount)}</td>
                      <td><StatusBadge status={i.status}/></td>
                    </tr>
                  ))}
                  {!loading && (!data||!data.length) && <tr><td colSpan="7" className="text-center py-8 text-gray-400">No pending installments</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Revenue */}
      {tab === 'revenue' && (
        <div className="space-y-5">
          {loading ? <Loader/> : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="card">
                  <p className="text-sm text-gray-500">Total Collected</p>
                  <p className="text-2xl font-bold text-primary-600">{formatPKR(data?.total_collected)}</p>
                </div>
                <div className="card">
                  <p className="text-sm text-gray-500">Outstanding</p>
                  <p className="text-2xl font-bold text-amber-600">{formatPKR(data?.outstanding)}</p>
                </div>
              </div>
              {data?.monthly?.length > 0 && (
                <div className="card">
                  <h3 className="font-semibold text-gray-800 mb-4">Monthly Collections</h3>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={data.monthly.slice().reverse()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                      <XAxis dataKey="month" tick={{ fontSize: 12 }}/>
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `${(v/1000000).toFixed(1)}M`}/>
                      <Tooltip formatter={v => formatPKR(v)}/>
                      <Bar dataKey="collected" fill="#0ea5e9" radius={[4,4,0,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Ledger */}
      {tab === 'ledger' && (
        <div className="space-y-4">
          <div className="flex gap-3">
            <input className="input flex-1 max-w-xs" placeholder="Customer ID" type="number" onChange={e=>setFilters({customer_id:e.target.value})}/>
            <button onClick={load} className="btn-primary btn-sm">Load Ledger</button>
          </div>
          {loading ? <Loader/> : data && (
            <div className="space-y-4">
              <div className="card">
                <p className="font-bold text-gray-900">{data.customer?.full_name}</p>
                <p className="text-sm text-gray-500 font-mono">{data.customer?.cnic}</p>
              </div>
              <div className="table-container bg-white">
                <table className="table">
                  <thead><tr><th>Date</th><th>Receipt</th><th>Amount</th><th>Mode</th></tr></thead>
                  <tbody>
                    {(data.payments||[]).map(p=>(
                      <tr key={p.id}>
                        <td>{formatDate(p.payment_date)}</td>
                        <td className="font-mono text-xs">{p.receipt_number}</td>
                        <td className="font-bold">{formatPKR(p.amount_paid)}</td>
                        <td className="capitalize">{p.payment_mode?.replace('_',' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Loader() {
  return <div className="flex justify-center py-16"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"/></div>
}
