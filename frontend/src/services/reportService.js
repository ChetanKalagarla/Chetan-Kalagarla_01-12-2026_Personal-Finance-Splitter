import { apiRequest } from './api'

export const reportService = {
  getReports(token) {
    return apiRequest('/api/reports', {
      method: 'GET',
      token,
    })
  },
}
