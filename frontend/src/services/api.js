const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export async function apiRequest(endpoint, options = {}) {
  const { token, headers, ...requestOptions } = options

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...requestOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const detail = data?.detail

    const message = Array.isArray(detail)
      ? detail.map(item => item.msg).join(', ')
      : typeof detail === 'string'
        ? detail
        : 'Something went wrong. Please try again.'

    throw new Error(message)
  }

  return data
}
