export const formatPKR = (amount) =>
  'PKR ' + Number(amount || 0).toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const PLOT_STATUS_COLORS = {
  available: 'bg-emerald-100 text-emerald-700',
  booked:    'bg-amber-100 text-amber-700',
  sold:      'bg-red-100 text-red-700',
  on_hold:   'bg-orange-100 text-orange-700',
  reserved:  'bg-gray-100 text-gray-600',
}

export const PLOT_MAP_COLORS = {
  available:      '#22c55e',
  booked:         '#f59e0b',
  sold:           '#ef4444',
  on_hold:        '#f97316',
  reserved:       '#6b7280',
  park:           '#3b82f6',
  mosque:         '#0d9488',
  road:           '#9ca3af',
}

export const INSTALLMENT_STATUS_COLORS = {
  pending:  'bg-blue-100 text-blue-700',
  paid:     'bg-emerald-100 text-emerald-700',
  partial:  'bg-amber-100 text-amber-700',
  overdue:  'bg-red-100 text-red-700',
}
