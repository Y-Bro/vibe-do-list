import { request } from './client'
import type { AuthResponse, User } from './types'

export function register(email: string, password: string) {
  return request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: { email, password },
  })
}

export function login(email: string, password: string) {
  return request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function getMe() {
  return request<{ user: User }>('/auth/me')
}
