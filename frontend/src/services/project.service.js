import api from './api'

export const projectService = {
  getAll: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  getBlocks: (projectId) => api.get(`/projects/${projectId}/blocks`),
  createBlock: (projectId, data) => api.post(`/projects/${projectId}/blocks`, data),
  updateBlock: (id, data) => api.put(`/blocks/${id}`, data),
  deleteBlock: (id) => api.delete(`/blocks/${id}`),
  getPlotsByProject: (projectId, params) => api.get(`/projects/${projectId}/plots`, { params }),
  getPlotsByBlock: (blockId) => api.get(`/blocks/${blockId}/plots`),
  createPlot: (data) => api.post('/plots', data),
  createBulkPlots: (data) => api.post('/plots/bulk', data),
  updatePlot: (id, data) => api.put(`/plots/${id}`, data),
}
