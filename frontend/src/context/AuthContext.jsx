import { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('re_user')) } catch { return null }
  })

  const login = useCallback((token, userData) => {
    localStorage.setItem('re_token', token)
    localStorage.setItem('re_user', JSON.stringify(userData))
    setUser(userData)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('re_token')
    localStorage.removeItem('re_user')
    setUser(null)
  }, [])

  const hasRole = useCallback((...roles) => roles.includes(user?.role), [user])
  const canEdit = useCallback(() => hasRole('manager','admin','super_admin'), [hasRole])
  const canDelete = useCallback(() => hasRole('admin','super_admin'), [hasRole])
  const isAdmin = useCallback(() => hasRole('admin','super_admin'), [hasRole])

  return (
    <AuthContext.Provider value={{ user, login, logout, hasRole, canEdit, canDelete, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
