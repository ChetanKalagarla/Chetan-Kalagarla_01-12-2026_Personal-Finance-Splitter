import { apiRequest } from './api'

export const dashboardService = {
  getDashboard(token) {
    return apiRequest('/api/dashboard', {
      method: 'GET',
      token,
    })
  },
}
