import { useCallback, useEffect, useMemo, useState } from 'react'
import { getMe, login as apiLogin, register as apiRegister } from '@/api/auth'
import { getToken, setToken } from '@/api/client'
import { queryClient } from '@/lib/queryClient'
import type { User } from '@/api/types'
import { AuthContext, type AuthState } from './context'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(Boolean(getToken()))

  // Bootstrap: if a token survived a reload, resolve the user behind it.
  useEffect(() => {
    if (!getToken()) return
    let cancelled = false
    getMe()
      .then(({ user }) => {
        if (!cancelled) setUser(user)
      })
      .catch(() => {
        // Token expired or invalid — drop it silently.
        setToken(null)
      })
      .finally(() => {
        if (!cancelled) setInitializing(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const { token, user } = await apiLogin(email, password)
    setToken(token)
    setUser(user)
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    const { token, user } = await apiRegister(email, password)
    setToken(token)
    setUser(user)
  }, [])

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
    queryClient.clear()
  }, [])

  const value = useMemo<AuthState>(
    () => ({ user, initializing, login, register, logout }),
    [user, initializing, login, register, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
