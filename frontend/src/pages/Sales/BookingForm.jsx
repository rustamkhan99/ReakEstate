import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Save, Calculator } from 'lucide-react'
import { bookingService } from '../../services/booking.service'
import { projectService } from '../../services/project.service'
import { customerService } from '../../services/customer.service'
import { formatPKR } from '../../utils/format'

export default function BookingForm() {
  const [form, setForm] = useState({
    plot_id: '', customer_id: '', sale_date: new Date().toISOString().split('T')[0],
    full_price: '', advance_amount: '', advance_mode: 'cash', advance_reference: '',
    installment_months: '12', sale_agent: '', remarks: ''
  })
  const [projects, setProjects] = useState([])
  const [blocks, setBlocks] = useState([])
  const [plots, setPlots] = useState([])
  const [customers, setCustomers] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [selectedBlock, setSelectedBlock] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([projectService.getAll(), customerService.getAll()]).then(([pr, cr]) => {
      setProjects(pr.data.data)
      setCustomers(cr.data.data)
    })
  }, [])

  const onProjectChange = async (pid) => {
    setSelectedProject(pid); setSelectedBlock(''); setPlots([]); setBlocks([])
    setForm(p => ({ ...p, plot_id: '', full_price: '' }))
    if (pid) {
      const r = await projectService.getBlocks(pid)
      setBlocks(r.data.data)
    }
  }

  const onBlockChange = async (bid) => {
    setSelectedBlock(bid); setPlots([]); setForm(p => ({ ...p, plot_id: '', full_price: '' }))
    if (bid) {
      const r = await projectService.getPlotsByBlock(bid)
      setPlots(r.data.data.filter(p => p.status === 'available'))
    }
  }

  const onPlotChange = (pid) => {
    const plot = plots.find(p => p.id == pid)
    setForm(p => ({ ...p, plot_id: pid, full_price: plot?.full_price || '' }))
  }

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const calc = () => {
    const full = parseFloat(form.full_price) || 0
    const advance = parseFloat(form.advance_amount) || 0
    const remaining = full - advance
    const months = parseInt(form.installment_months) || 0
    const monthly = months > 0 ? (remaining / months).toFixed(2) : 0
    return { remaining, monthly, months }
  }

  const { remaining, monthly, months } = calc()

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await bookingService.create({ ...form, full_price: parseFloat(form.full_price), advance_amount: parseFloat(form.advance_amount)||0 })
      toast.success('Booking created!')
      navigate(`/bookings/${res.data.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create booking')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/bookings" className="btn-secondary btn-sm"><ArrowLeft size={14}/></Link>
        <h2 className="page-title">New Booking</h2>
      </div>

      <form onSubmit={handle} className="space-y-6">
        {/* Plot Selection */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Plot Selection</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="form-group">
              <label className="label">Project *</label>
              <select className="input" required value={selectedProject} onChange={e=>onProjectChange(e.target.value)}>
                <option value="">Select project</option>
                {projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Block *</label>
              <select className="input" required value={selectedBlock} onChange={e=>onBlockChange(e.target.value)} disabled={!selectedProject}>
                <option value="">Select block</option>
                {blocks.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Plot *</label>
              <select className="input" required value={form.plot_id} onChange={e=>onPlotChange(e.target.value)} disabled={!selectedBlock}>
                <option value="">Select available plot</option>
                {plots.map(p=><option key={p.id} value={p.id}>{p.plot_number} — {p.size} {p.size_unit}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Customer */}
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-800">Customer</h3>
            <Link to="/customers/new" className="text-xs text-primary-600 hover:underline">+ New Customer</Link>
          </div>
          <div className="form-group">
            <label className="label">Select Customer *</label>
            <select className="input" required value={form.customer_id} onChange={e=>set('customer_id',e.target.value)}>
              <option value="">Search and select customer</option>
              {customers.map(c=><option key={c.id} value={c.id}>{c.full_name} — {c.cnic}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="label">Sale Date *</label>
            <input className="input" type="date" required value={form.sale_date} onChange={e=>set('sale_date',e.target.value)}/>
          </div>
        </div>

        {/* Financials */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Financial Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Full Plot Price (PKR) *</label>
              <input className="input" type="number" required value={form.full_price} onChange={e=>set('full_price',e.target.value)} placeholder="1000000"/>
            </div>
            <div className="form-group">
              <label className="label">Advance Amount (PKR)</label>
              <input className="input" type="number" value={form.advance_amount} onChange={e=>set('advance_amount',e.target.value)} placeholder="100000"/>
            </div>
            <div className="form-group">
              <label className="label">Payment Mode for Advance</label>
              <select className="input" value={form.advance_mode} onChange={e=>set('advance_mode',e.target.value)}>
                <option value="cash">Cash</option>
                <option value="cheque">Cheque</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="online">Online</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Cheque / Reference No.</label>
              <input className="input" value={form.advance_reference} onChange={e=>set('advance_reference',e.target.value)} placeholder="Optional"/>
            </div>
            <div className="form-group">
              <label className="label">Installment Duration (months)</label>
              <select className="input" value={form.installment_months} onChange={e=>set('installment_months',e.target.value)}>
                <option value="0">Cash (no installments)</option>
                <option value="6">6 months</option>
                <option value="12">12 months</option>
                <option value="18">18 months</option>
                <option value="24">24 months</option>
                <option value="36">36 months</option>
                <option value="48">48 months</option>
                <option value="60">60 months</option>
              </select>
            </div>
          </div>

          {/* Summary */}
          {form.full_price && (
            <div className="bg-primary-50 border border-primary-100 rounded-2xl p-4 grid grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-xs text-gray-500">Remaining</p>
                <p className="font-bold text-gray-900 text-sm">{formatPKR(remaining)}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Installments</p>
                <p className="font-bold text-gray-900 text-sm">{months || 'N/A'}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-500">Monthly</p>
                <p className="font-bold text-primary-600 text-sm">{months > 0 ? formatPKR(monthly) : 'Cash'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Extra */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-gray-800">Additional Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Sale Agent</label>
              <input className="input" value={form.sale_agent} onChange={e=>set('sale_agent',e.target.value)} placeholder="Agent name"/>
            </div>
            <div className="form-group">
              <label className="label">Remarks</label>
              <input className="input" value={form.remarks} onChange={e=>set('remarks',e.target.value)}/>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-primary btn-lg">
            <Save size={16}/>{loading?'Creating...':'Create Booking'}
          </button>
          <Link to="/bookings" className="btn-secondary btn-lg">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
