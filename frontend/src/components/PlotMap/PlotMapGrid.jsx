import { PLOT_MAP_COLORS } from '../../utils/format'
import { useNavigate } from 'react-router-dom'

const TYPE_COLORS = {
  park:          '#3b82f6',
  mosque:        '#0d9488',
  road:          '#9ca3af',
  reserved:      '#6b7280',
}

function getColor(plot) {
  if (['park','mosque','road'].includes(plot.plot_type)) return TYPE_COLORS[plot.plot_type]
  return PLOT_MAP_COLORS[plot.status] || '#6b7280'
}

const LEGEND = [
  { color: '#22c55e', label: 'Available' },
  { color: '#f59e0b', label: 'Booked' },
  { color: '#ef4444', label: 'Sold' },
  { color: '#f97316', label: 'On Hold' },
  { color: '#3b82f6', label: 'Park' },
  { color: '#0d9488', label: 'Mosque' },
  { color: '#9ca3af', label: 'Road' },
]

export default function PlotMapGrid({ plots = [], onPlotClick }) {
  const navigate = useNavigate()

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-4">
        {LEGEND.map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: l.color }} />
            <span className="text-xs text-gray-500">{l.label}</span>
          </div>
        ))}
      </div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))' }}>
        {plots.map(plot => (
          <button
            key={plot.id}
            onClick={() => onPlotClick ? onPlotClick(plot) : null}
            title={`Plot ${plot.plot_number}\nType: ${plot.plot_type}\nStatus: ${plot.status}\nPrice: PKR ${Number(plot.full_price).toLocaleString()}`}
            className="relative aspect-square rounded-lg flex items-center justify-center text-xs font-bold text-white cursor-pointer hover:opacity-80 hover:scale-105 transition-all shadow-sm border border-white/20"
            style={{ background: getColor(plot) }}
          >
            <span className="leading-none text-center px-0.5 break-all text-[9px]">{plot.plot_number}</span>
            {plot.corner_plot == 1 && (
              <div className="absolute top-0.5 right-0.5 w-2 h-2 bg-white/70 rounded-sm" title="Corner Plot" />
            )}
          </button>
        ))}
        {plots.length === 0 && (
          <div className="col-span-full text-center text-gray-400 text-sm py-8">No plots found</div>
        )}
      </div>
    </div>
  )
}
