import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, MapPin, FolderOpen } from 'lucide-react'
import { projectService } from '../../services/project.service'
import StatusBadge from '../../components/Common/StatusBadge'
import { formatDate } from '../../utils/format'

export default function ProjectList() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    projectService.getAll().then(r => setProjects(r.data.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"/></div>

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="page-header">
        <div>
          <h2 className="page-title">Projects</h2>
          <p className="text-gray-500 text-sm mt-1">{projects.length} housing societies</p>
        </div>
        <Link to="/projects/new" className="btn-primary"><Plus size={16}/>New Project</Link>
      </div>

      {projects.length === 0 ? (
        <div className="card text-center py-16">
          <FolderOpen className="w-12 h-12 text-gray-300 mx-auto mb-3"/>
          <p className="text-gray-500 font-medium">No projects yet</p>
          <Link to="/projects/new" className="btn-primary mt-4 inline-flex">Create First Project</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map(p => (
            <Link key={p.id} to={`/projects/${p.id}`} className="card hover:shadow-card-hover transition-all group block">
              {p.map_image && (
                <div className="h-40 -mx-6 -mt-6 mb-4 overflow-hidden rounded-t-2xl bg-gray-100">
                  <img src={p.map_image} alt="Map" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                </div>
              )}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors truncate">{p.name}</h3>
                  <div className="flex items-center gap-1 text-gray-400 text-xs mt-1">
                    <MapPin size={11}/><span className="truncate">{p.city || p.location || '—'}</span>
                  </div>
                </div>
                <StatusBadge status={p.status}/>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100">
                <div className="text-center">
                  <div className="text-lg font-bold text-gray-900">{p.block_count || 0}</div>
                  <div className="text-xs text-gray-400">Blocks</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-gray-900">{p.plot_count || 0}</div>
                  <div className="text-xs text-gray-400">Plots</div>
                </div>
                <div className="text-center">
                  <div className="text-xs font-medium text-gray-600">{p.total_area} {p.area_unit}</div>
                  <div className="text-xs text-gray-400">Area</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
