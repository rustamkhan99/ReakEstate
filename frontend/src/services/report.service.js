import api from './api'

export const reportService = {
  dashboard: () => api.get('/reports/dashboard'),
  plots: (params) => api.get('/reports/plots', { params }),
  sales: (params) => api.get('/reports/sales', { params }),
  ledger: (customerId) => api.get(`/reports/ledger/${customerId}`),
  installmentsDue: (params) => api.get('/reports/installments-due', { params }),
  revenue: () => api.get('/reports/revenue'),
}
