import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import authApi from '@/features/auth/services/authApi'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(() => localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    if (!token) { setLoading(false); return }
    authApi.me()
      .then(({ data }) => setUser(data.data.user))
      .catch(() => { localStorage.removeItem('token'); setToken(null) })
      .finally(() => setLoading(false))
  }, [])

  const persist = useCallback((tok, usr) => {
    localStorage.setItem('token', tok)
    setToken(tok); setUser(usr); setError(null)
  }, [])

  const login = useCallback(async (credentials) => {
    setError(null)
    const { data } = await authApi.login(credentials)
    persist(data.data.token, data.data.user)
    return data.data.user
  }, [persist])

  const register = useCallback(async (payload) => {
    setError(null)
    const { data } = await authApi.register(payload)
    persist(data.data.token, data.data.user)
    return data.data.user
  }, [persist])

  const logout = useCallback(async () => {
    try { await authApi.logout() } catch (_) {}
    localStorage.removeItem('token')
    setToken(null); setUser(null)
  }, [])

  const value = useMemo(() => ({
    user, token, loading, error,
    isAuthenticated: !!user,
    isAdmin:    user?.role === 'admin',
    isMerchant: user?.role === 'merchant',
    isCustomer: user?.role === 'customer',
    isApprovedMerchant: user?.role === 'merchant' && user?.merchant_status === 'approved',
    login, register, logout,
    clearError: () => setError(null),
  }), [user, token, loading, error, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
