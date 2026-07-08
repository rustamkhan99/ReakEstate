import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart2, Users, MapPin, TrendingUp, AlertTriangle, Clock, CheckCircle, Building } from 'lucide-react'
import { reportService } from '../../services/report.service'
import { formatPKR, formatDate } from '../../utils/format'
import StatusBadge from '../../components/Common/StatusBadge'

function KpiCard({ icon: Icon, label, value, sub, color = 'blue', to }) {
  const colors = {
    blue:   'from-blue-500 to-blue-600',
    green:  'from-emerald-500 to-emerald-600',
    amber:  'from-amber-500 to-amber-600',
    red:    'from-red-500 to-red-600',
    purple: 'from-purple-500 to-purple-600',
    teal:   'from-teal-500 to-teal-600',
  }
  const Wrapper = to ? Link : 'div'
  return (
    <Wrapper to={to} className={`card flex items-start gap-4 hover:shadow-card-hover transition-all ${to ? 'cursor-pointer' : ''}`}>
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${colors[color]} flex items-center justify-center flex-shrink-0 shadow-sm`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5 truncate">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </Wrapper>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    reportService.dashboard().then(r => setData(r.data.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  const plotStats = {}
  data?.plot_stats?.forEach(s => { plotStats[s.status] = parseInt(s.count) })
  const totalPlots = Object.values(plotStats).reduce((a, b) => a + b, 0)

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Real-time overview of your portfolio</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Building} label="Total Projects" value={data?.total_projects ?? 0} color="blue" to="/projects" />
        <KpiCard icon={Users} label="Total Customers" value={data?.total_customers ?? 0} color="purple" to="/customers" />
        <KpiCard icon={MapPin} label="Available Plots" value={plotStats.available ?? 0}
          sub={`${totalPlots} total plots`} color="green" to="/reports/plots?status=available" />
        <KpiCard icon={CheckCircle} label="Sold Plots" value={plotStats.sold ?? 0}
          sub={`${plotStats.booked ?? 0} booked`} color="teal" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={TrendingUp} label="Revenue (This Month)" value={formatPKR(data?.revenue_month)} color="green" />
        <KpiCard icon={BarChart2} label="Total Revenue" value={formatPKR(data?.revenue_total)} color="blue" />
        <KpiCard icon={Clock} label="Outstanding Balance" value={formatPKR(data?.outstanding_balance)} color="amber" />
        <KpiCard icon={AlertTriangle} label="Overdue Installments"
          value={data?.overdue_count ?? 0}
          sub={formatPKR(data?.overdue_amount)}
          color="red" to="/reports/due?overdue_only=1" />
      </div>

      {/* Two column: recent bookings + upcoming installments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Recent Bookings</h3>
            <Link to="/bookings" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {data?.recent_bookings?.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No bookings yet</p>}
            {data?.recent_bookings?.map(b => (
              <Link key={b.id} to={`/bookings/${b.id}`} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-all group">
                <div>
                  <p className="text-sm font-medium text-gray-800 group-hover:text-primary-600">{b.customer_name}</p>
                  <p className="text-xs text-gray-400">{b.project_name} — Plot {b.plot_number} • {formatDate(b.sale_date)}</p>
                </div>
                <span className="text-sm font-semibold text-gray-700">{formatPKR(b.full_price)}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Upcoming Installments (7 days)</h3>
            <Link to="/reports/due" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {data?.upcoming_installments?.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No upcoming installments</p>}
            {data?.upcoming_installments?.map(i => (
              <div key={i.id} className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-100">
                <div>
                  <p className="text-sm font-medium text-gray-800">{i.customer_name}</p>
                  <p className="text-xs text-gray-500">Plot {i.plot_number} • Due {formatDate(i.due_date)}</p>
                </div>
                <div className="text-right">
                  <StatusBadge status={i.status} />
                  <p className="text-xs font-semibold text-gray-700 mt-1">{formatPKR(i.amount)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
