import { createContext, useState, useEffect } from 'react'
import { authService } from '../services/authService'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) return

    const interval = setInterval(async () => {
      try {
        await authService.getProfile(token)
      } catch {
        setToken(null)
        setUser(null)
      }
    }, 60000)

    return () => clearInterval(interval)
  }, [token])

  async function login(email, password) {
    setLoading(true)

    try {
      const response = await authService.login(email, password)

      const profile = await authService.getProfile(
        response.access_token
      )

      setToken(response.access_token)
      setUser({
        ...profile.profile,
        email: profile.email,
      })

      return response
    } finally {
      setLoading(false)
    }
  }

  async function register(fullName, email, password) {
    return authService.register(fullName, email, password)
  }

  function logout() {
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
