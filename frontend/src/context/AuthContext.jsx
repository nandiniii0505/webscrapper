import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  persistSession,
  setUnauthorizedHandler,
} from '../services/api'
import { loginRequest, registerRequest } from '../services/authService'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [token, setToken] = useState(getStoredToken)
  const [user, setUser] = useState(getStoredUser)

  const logout = useCallback(() => {
    clearSession()
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout()
    })
    return () => setUnauthorizedHandler(null)
  }, [logout])

  const login = useCallback(async (credentials) => {
    const data = await loginRequest(credentials)
    persistSession(data.token, data.user)
    setToken(data.token)
    setUser(data.user)
    return data
  }, [])

  const register = useCallback(async (payload) => {
    const data = await registerRequest(payload)
    persistSession(data.token, data.user)
    setToken(data.token)
    setUser(data.user)
    return data
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
