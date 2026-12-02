import { apiRequest } from './api'

export const authService = {
  register(fullName, email, password) {
    return apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        full_name: fullName,
        email,
        password,
      }),
    })
  },

  login(email, password) {
    return apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
      }),
    })
  },

  getProfile(token) {
    return apiRequest('/api/auth/me', {
      method: 'GET',
      token,
    })
  },
}
