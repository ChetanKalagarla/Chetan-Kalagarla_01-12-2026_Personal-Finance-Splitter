import { apiRequest } from './api'

export const settlementService = {
  getBalances(token, groupId) {
    return apiRequest(`/api/settlements/balances/${groupId}`, {
      method: 'GET',
      token,
    })
  },

  getDebts(token, groupId) {
    return apiRequest(`/api/settlements/debts/${groupId}`, {
      method: 'GET',
      token,
    })
  },

  getSettlements(token) {
    return apiRequest('/api/settlements', {
      method: 'GET',
      token,
    })
  },

  createSettlement(token, data) {
    return apiRequest('/api/settlements', {
      method: 'POST',
      token,
      body: JSON.stringify(data),
    })
  },

  confirmSettlement(token, settlementId) {
    return apiRequest(`/api/settlements/${settlementId}/confirm`, {
      method: 'POST',
      token,
    })
  },
}
