import { apiRequest } from './api'

export const aiService = {
  getInsights(token) {
    return apiRequest('/api/ai/insights', {
      method: 'GET',
      token,
    })
  },

  chat(token, message) {
    return apiRequest('/api/ai/chat', {
      method: 'POST',
      token,
      body: JSON.stringify({ message }),
    })
  },
}
