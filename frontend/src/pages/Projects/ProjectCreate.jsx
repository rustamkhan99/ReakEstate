import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Save } from 'lucide-react'
import { projectService } from '../../services/project.service'

export default function ProjectCreate() {
  const [form, setForm] = useState({
    name: '', location: '', total_area: '', area_unit: 'marla',
    city: '', description: '', status: 'planning', start_date: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handle = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await projectService.create(form)
      toast.success('Project created!')
      navigate(`/projects/${res.data.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create project')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/projects" className="btn-secondary btn-sm"><ArrowLeft size={14}/></Link>
        <h2 className="page-title">New Project</h2>
      </div>
      <form onSubmit={handle} className="card space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 form-group">
            <label className="label">Project Name *</label>
            <input className="input" required value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Green Valley Phase 1"/>
          </div>
          <div className="form-group">
            <label className="label">City</label>
            <input className="input" value={form.city} onChange={e=>set('city',e.target.value)} placeholder="Lahore"/>
          </div>
          <div className="form-group">
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={e=>set('status',e.target.value)}>
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="form-group">
            <label className="label">Total Area</label>
            <input className="input" type="number" step="0.01" value={form.total_area} onChange={e=>set('total_area',e.target.value)} placeholder="100"/>
          </div>
          <div className="form-group">
            <label className="label">Area Unit</label>
            <select className="input" value={form.area_unit} onChange={e=>set('area_unit',e.target.value)}>
              <option value="marla">Marla</option>
              <option value="kanal">Kanal</option>
              <option value="sqft">Sq. Ft.</option>
              <option value="acres">Acres</option>
            </select>
          </div>
          <div className="form-group">
            <label className="label">Start Date</label>
            <input className="input" type="date" value={form.start_date} onChange={e=>set('start_date',e.target.value)}/>
          </div>
          <div className="sm:col-span-2 form-group">
            <label className="label">Location / Address</label>
            <input className="input" value={form.location} onChange={e=>set('location',e.target.value)} placeholder="Street 5, DHA Lahore"/>
          </div>
          <div className="sm:col-span-2 form-group">
            <label className="label">Description / Notes</label>
            <textarea className="input min-h-[80px] resize-none" value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Optional notes..."/>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary"><Save size={16}/>{loading?'Saving...':'Create Project'}</button>
          <Link to="/projects" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
