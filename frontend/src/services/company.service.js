import api from './api'

export const companyService = {
  get: () => api.get('/settings/company'),
  save: (data) => api.post('/settings/company', data),
}
