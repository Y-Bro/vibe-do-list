import { createContext, useContext } from 'react'
import type { User } from '@/api/types'

export interface AuthState {
  user: User | null
  /** True while we bootstrap an existing token on first load. */
  initializing: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
