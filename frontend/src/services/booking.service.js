import api from './api'

export const bookingService = {
  getAll: (params) => api.get('/bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  getInstallments: (id) => api.get(`/bookings/${id}/installments`),
  issueTempFile: (id) => api.post(`/bookings/${id}/temporary-file`),
  downloadTempFile: (id) => `${api.defaults.baseURL}/bookings/${id}/temporary-file/download`,
  issueBuilderFile: (id) => api.post(`/bookings/${id}/builder-file`),
  downloadBuilderFile: (id) => `${api.defaults.baseURL}/bookings/${id}/builder-file/download`,
}
