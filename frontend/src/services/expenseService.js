import { apiRequest } from './api'

export const expenseService = {
  getCategories(token) {
    return apiRequest('/api/expenses/categories', {
      method: 'GET',
      token,
    })
  },

  getExpenses(token) {
    return apiRequest('/api/expenses', {
      method: 'GET',
      token,
    })
  },

  createExpense(token, data) {
    return apiRequest('/api/expenses', {
      method: 'POST',
      token,
      body: JSON.stringify(data),
    })
  },

  getSplits(token, expenseId) {
    return apiRequest(`/api/expenses/${expenseId}/splits`, {
      method: 'GET',
      token,
    })
  },
}
