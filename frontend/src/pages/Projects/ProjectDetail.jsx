import { useEffect, useState, Suspense } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Grid, List, Box } from 'lucide-react'
import { projectService } from '../../services/project.service'
import PlotMapGrid from '../../components/PlotMap/PlotMapGrid'
import { lazy } from 'react'
const PlotMap3D = lazy(() => import('../../components/PlotMap/PlotMap3D'))
import Modal from '../../components/Common/Modal'
import StatusBadge from '../../components/Common/StatusBadge'
import { formatPKR, formatDate } from '../../utils/format'

export default function ProjectDetail() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [plots, setPlots] = useState([])
  const [blocks, setBlocks] = useState([])
  const [view, setView] = useState('map')
  const [loading, setLoading] = useState(true)
  const [blockModal, setBlockModal] = useState(false)
  const [plotModal, setPlotModal] = useState(false)
  const [blockForm, setBlockForm] = useState({ name: '', description: '' })
  const [plotForm, setPlotForm] = useState({ block_id: '', plot_number: '', plot_type: 'residential', size: '', size_unit: 'marla', dimensions: '', corner_plot: 0, full_price: '', notes: '' })
  const [plotMode, setPlotMode] = useState('single') // 'single' | 'series'
  const [seriesForm, setSeriesForm] = useState({ block_id: '', prefix: '', from: '', to: '', plot_type: 'residential', size: '', size_unit: 'marla', dimensions: '', full_price: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const [filterBlock, setFilterBlock] = useState('')

  const load = async () => {
    try {
      const [pRes, plotsRes, blocksRes] = await Promise.all([
        projectService.getById(id),
        projectService.getPlotsByProject(id),
        projectService.getBlocks(id),
      ])
      setProject(pRes.data.data)
      setPlots(plotsRes.data.data)
      setBlocks(blocksRes.data.data)
    } catch { toast.error('Failed to load project') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [id])

  const addBlock = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await projectService.createBlock(id, blockForm)
      toast.success('Block added'); setBlockModal(false); setBlockForm({ name: '', description: '' }); load()
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') } finally { setSaving(false) }
  }

  const addPlot = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await projectService.createPlot({ ...plotForm, project_id: id })
      toast.success('Plot added')
      setPlotModal(false)
      setPlotForm({ block_id:'', plot_number:'', plot_type:'residential', size:'', size_unit:'marla', dimensions:'', corner_plot:0, full_price:'', notes:'' })
      load()
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') } finally { setSaving(false) }
  }

  const addBulkPlots = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      const from = parseInt(seriesForm.from)
      const to   = parseInt(seriesForm.to)
      if (isNaN(from) || isNaN(to) || from > to) { toast.error('From must be ≤ To'); setSaving(false); return }
      if (to - from > 999) { toast.error('Max 1000 plots per batch'); setSaving(false); return }
      const res = await projectService.createBulkPlots({ ...seriesForm, project_id: id, from, to })
      toast.success(`${res.data.data.count} plots created (${seriesForm.prefix}${String(from).padStart(String(seriesForm.from).length,0)} → ${seriesForm.prefix}${String(to).padStart(String(seriesForm.to).length,0)})`)
      setPlotModal(false)
      setSeriesForm({ block_id:'', prefix:'', from:'', to:'', plot_type:'residential', size:'', size_unit:'marla', dimensions:'', full_price:'', notes:'' })
      load()
    } catch(err) { toast.error(err.response?.data?.message || 'Failed') } finally { setSaving(false) }
  }

  const filteredPlots = filterBlock ? plots.filter(p => p.block_id == filterBlock) : plots
  const stats = { available: 0, booked: 0, sold: 0, reserved: 0 }
  plots.forEach(p => { stats[p.status] = (stats[p.status] || 0) + 1 })

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"/></div>
  if (!project) return <div className="text-center py-20 text-gray-400">Project not found</div>

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/projects" className="btn-secondary btn-sm"><ArrowLeft size={14}/></Link>
        <div className="flex-1 min-w-0">
          <h2 className="page-title truncate">{project.name}</h2>
          <p className="text-gray-400 text-sm">{project.city} {project.location && `• ${project.location}`}</p>
        </div>
        <StatusBadge status={project.status}/>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          {label:'Available', val:stats.available, color:'text-emerald-600'},
          {label:'Booked', val:stats.booked, color:'text-amber-600'},
          {label:'Sold', val:stats.sold, color:'text-red-600'},
          {label:'Reserved', val:stats.reserved, color:'text-gray-500'},
        ].map(s => (
          <div key={s.label} className="card text-center py-3">
            <div className={`text-2xl font-bold ${s.color}`}>{s.val}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 items-center">
        <button onClick={() => setBlockModal(true)} className="btn-secondary btn-sm"><Plus size={14}/>Add Block</button>
        <button onClick={() => setPlotModal(true)} className="btn-primary btn-sm"><Plus size={14}/>Add Plot</button>
        <select className="input w-auto text-sm py-1.5" value={filterBlock} onChange={e=>setFilterBlock(e.target.value)}>
          <option value="">All Blocks</option>
          {blocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <div className="flex gap-1 ml-auto">
          <button onClick={() => setView('map')} className={`btn-sm btn ${view==='map'?'btn-primary':'btn-secondary'}`}><Grid size={14}/>Map</button>
          <button onClick={() => setView('3d')} className={`btn-sm btn ${view==='3d'?'btn-primary':'btn-secondary'}`}><Box size={14}/>3D</button>
          <button onClick={() => setView('list')} className={`btn-sm btn ${view==='list'?'btn-primary':'btn-secondary'}`}><List size={14}/>List</button>
        </div>
      </div>

      {/* Blocks */}
      {blocks.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {blocks.map(b => (
            <div key={b.id} className="px-3 py-1.5 bg-gray-100 rounded-xl text-sm font-medium text-gray-700 flex items-center gap-2">
              {b.name}
              <span className="text-gray-400 text-xs">({b.plot_count} plots)</span>
            </div>
          ))}
        </div>
      )}

      {view === 'map' ? (
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Plot Map — {filteredPlots.length} plots</h3>
          <PlotMapGrid plots={filteredPlots} />
        </div>
      ) : view === '3d' ? (
        <div className="card p-0 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">3D Plot Map — {filteredPlots.length} plots</h3>
            <span className="text-xs text-gray-400">Click ✏️ Edit Mode to place objects · positions saved locally</span>
          </div>
          <Suspense fallback={<div className="flex justify-center items-center h-64 text-gray-400 text-sm">Loading 3D scene…</div>}>
            <PlotMap3D plots={filteredPlots} projectId={id} />
          </Suspense>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead><tr><th>Plot #</th><th>Block</th><th>Type</th><th>Size</th><th>Price</th><th>Status</th></tr></thead>
            <tbody>
              {filteredPlots.map(p => (
                <tr key={p.id}>
                  <td className="font-semibold text-primary-600">{p.plot_number}</td>
                  <td>{p.block_name}</td>
                  <td className="capitalize">{p.plot_type?.replace('_',' ')}</td>
                  <td>{p.size} {p.size_unit}</td>
                  <td>{formatPKR(p.full_price)}</td>
                  <td><StatusBadge status={p.status}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Block Modal */}
      <Modal open={blockModal} onClose={() => setBlockModal(false)} title="Add Block">
        <form onSubmit={addBlock} className="space-y-4">
          <div className="form-group">
            <label className="label">Block Name *</label>
            <input className="input" required value={blockForm.name} onChange={e=>setBlockForm(p=>({...p,name:e.target.value}))} placeholder="Block A"/>
          </div>
          <div className="form-group">
            <label className="label">Description</label>
            <input className="input" value={blockForm.description} onChange={e=>setBlockForm(p=>({...p,description:e.target.value}))}/>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center">{saving?'Adding...':'Add Block'}</button>
        </form>
      </Modal>

      {/* Add Plot Modal */}
      <Modal open={plotModal} onClose={() => { setPlotModal(false); setPlotMode('single') }} title="Add Plot(s)" size="lg">
        {/* Mode toggle */}
        <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-5">
          <button type="button" onClick={() => setPlotMode('single')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${plotMode==='single' ? 'bg-white shadow text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}>
            Single Plot
          </button>
          <button type="button" onClick={() => setPlotMode('series')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${plotMode==='series' ? 'bg-white shadow text-primary-700' : 'text-gray-500 hover:text-gray-700'}`}>
            Series of Plots
          </button>
        </div>

        {plotMode === 'single' ? (
          <form onSubmit={addPlot} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Block *</label>
              <select className="input" required value={plotForm.block_id} onChange={e=>setPlotForm(p=>({...p,block_id:e.target.value}))}>
                <option value="">Select block</option>
                {blocks.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Plot Number *</label>
              <input className="input" required value={plotForm.plot_number} onChange={e=>setPlotForm(p=>({...p,plot_number:e.target.value}))} placeholder="A-101"/>
            </div>
            <div className="form-group">
              <label className="label">Plot Type</label>
              <select className="input" value={plotForm.plot_type} onChange={e=>setPlotForm(p=>({...p,plot_type:e.target.value}))}>
                {['residential','commercial','semi_commercial','park','mosque','road','reserved'].map(t=><option key={t} value={t}>{t.replace('_',' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="label">Size</label>
              <input className="input" type="number" step="0.01" value={plotForm.size} onChange={e=>setPlotForm(p=>({...p,size:e.target.value}))} placeholder="5"/>
            </div>
            <div className="form-group">
              <label className="label">Size Unit</label>
              <select className="input" value={plotForm.size_unit} onChange={e=>setPlotForm(p=>({...p,size_unit:e.target.value}))}>
                <option value="marla">Marla</option><option value="kanal">Kanal</option><option value="sqft">Sq. Ft.</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Dimensions</label>
              <input className="input" value={plotForm.dimensions} onChange={e=>setPlotForm(p=>({...p,dimensions:e.target.value}))} placeholder="25x45 ft"/>
            </div>
            <div className="form-group">
              <label className="label">Full Price (PKR)</label>
              <input className="input" type="number" value={plotForm.full_price} onChange={e=>setPlotForm(p=>({...p,full_price:e.target.value}))} placeholder="1000000"/>
            </div>
            <div className="form-group flex items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded text-primary-600" checked={plotForm.corner_plot==1} onChange={e=>setPlotForm(p=>({...p,corner_plot:e.target.checked?1:0}))}/>
                <span className="text-sm font-medium text-gray-700">Corner Plot</span>
              </label>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={saving} className="btn-primary w-full justify-center">{saving?'Adding...':'Add Plot'}</button>
            </div>
          </form>
        ) : (
          <form onSubmit={addBulkPlots} className="space-y-5">
            {/* Preview */}
            {seriesForm.prefix !== '' && seriesForm.from !== '' && seriesForm.to !== '' && parseInt(seriesForm.from) <= parseInt(seriesForm.to) && (
              <div className="bg-primary-50 border border-primary-100 rounded-xl px-4 py-3 text-sm">
                <span className="text-gray-500">Will create </span>
                <span className="font-bold text-primary-700">{parseInt(seriesForm.to) - parseInt(seriesForm.from) + 1} plots</span>
                <span className="text-gray-500"> from </span>
                <span className="font-mono font-semibold text-primary-700">
                  {seriesForm.prefix}{String(seriesForm.from).padStart(String(seriesForm.from).length, '0')}
                </span>
                <span className="text-gray-500"> to </span>
                <span className="font-mono font-semibold text-primary-700">
                  {seriesForm.prefix}{String(seriesForm.to).padStart(String(seriesForm.to).length, '0')}
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="label">Block *</label>
                <select className="input" required value={seriesForm.block_id} onChange={e=>setSeriesForm(p=>({...p,block_id:e.target.value}))}>
                  <option value="">Select block</option>
                  {blocks.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="label">Prefix <span className="text-gray-400 font-normal text-xs">(e.g. "A-" or "B-")</span></label>
                <input className="input font-mono" value={seriesForm.prefix} onChange={e=>setSeriesForm(p=>({...p,prefix:e.target.value}))} placeholder="A-"/>
              </div>

              <div className="form-group">
                <label className="label">From Number * <span className="text-gray-400 font-normal text-xs">(e.g. 001)</span></label>
                <input className="input font-mono" required type="text" pattern="\d+" value={seriesForm.from} onChange={e=>setSeriesForm(p=>({...p,from:e.target.value}))} placeholder="001"/>
              </div>

              <div className="form-group">
                <label className="label">To Number * <span className="text-gray-400 font-normal text-xs">(e.g. 300)</span></label>
                <input className="input font-mono" required type="text" pattern="\d+" value={seriesForm.to} onChange={e=>setSeriesForm(p=>({...p,to:e.target.value}))} placeholder="300"/>
              </div>

              <div className="form-group">
                <label className="label">Plot Type <span className="text-gray-400 font-normal text-xs">(applied to all)</span></label>
                <select className="input" value={seriesForm.plot_type} onChange={e=>setSeriesForm(p=>({...p,plot_type:e.target.value}))}>
                  {['residential','commercial','semi_commercial','park','mosque','road','reserved'].map(t=><option key={t} value={t}>{t.replace('_',' ')}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="label">Size</label>
                <input className="input" type="number" step="0.01" value={seriesForm.size} onChange={e=>setSeriesForm(p=>({...p,size:e.target.value}))} placeholder="5"/>
              </div>

              <div className="form-group">
                <label className="label">Size Unit</label>
                <select className="input" value={seriesForm.size_unit} onChange={e=>setSeriesForm(p=>({...p,size_unit:e.target.value}))}>
                  <option value="marla">Marla</option><option value="kanal">Kanal</option><option value="sqft">Sq. Ft.</option>
                </select>
              </div>

              <div className="form-group">
                <label className="label">Dimensions</label>
                <input className="input" value={seriesForm.dimensions} onChange={e=>setSeriesForm(p=>({...p,dimensions:e.target.value}))} placeholder="25x45 ft"/>
              </div>

              <div className="sm:col-span-2 form-group">
                <label className="label">Full Price per Plot (PKR)</label>
                <input className="input" type="number" value={seriesForm.full_price} onChange={e=>setSeriesForm(p=>({...p,full_price:e.target.value}))} placeholder="1000000"/>
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full justify-center btn-lg">
              {saving ? 'Creating plots...' : `Create ${seriesForm.from && seriesForm.to && parseInt(seriesForm.from)<=parseInt(seriesForm.to) ? parseInt(seriesForm.to)-parseInt(seriesForm.from)+1 : ''} Plots`}
            </button>
          </form>
        )}
      </Modal>
    </div>
  )
}
