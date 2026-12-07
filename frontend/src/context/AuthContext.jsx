import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let current = true
    authService.getSession().then(session => { if (current) setUser(session) }).finally(() => { if (current) setLoading(false) })
    return () => { current = false }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    async login(credentials) { const result = await authService.login(credentials); setUser(result.user || result); return result.user || result },
    async logout() { try { await authService.logout() } catch { /* encerra a sessão local mesmo se a API estiver indisponível */ } finally { setUser(null) } },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth precisa estar dentro de AuthProvider.')
  return context
}
