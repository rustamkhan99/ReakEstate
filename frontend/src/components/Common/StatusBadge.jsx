import clsx from 'clsx'

const COLORS = {
  // Plot status
  available:     'bg-emerald-100 text-emerald-700',
  booked:        'bg-amber-100 text-amber-700',
  sold:          'bg-red-100 text-red-700',
  on_hold:       'bg-orange-100 text-orange-700',
  reserved:      'bg-gray-100 text-gray-600',
  // Booking status
  active:        'bg-blue-100 text-blue-700',
  completed:     'bg-emerald-100 text-emerald-700',
  cancelled:     'bg-red-100 text-red-700',
  // Installment status
  pending:       'bg-blue-100 text-blue-700',
  paid:          'bg-emerald-100 text-emerald-700',
  partial:       'bg-amber-100 text-amber-700',
  overdue:       'bg-red-100 text-red-700',
  // Misc
  planning:      'bg-purple-100 text-purple-700',
  issued:        'bg-teal-100 text-teal-700',
  inactive:      'bg-gray-100 text-gray-500',
}

export default function StatusBadge({ status, label }) {
  return (
    <span className={clsx('badge', COLORS[status] || 'bg-gray-100 text-gray-600')}>
      {label || status?.replace(/_/g, ' ')}
    </span>
  )
}
