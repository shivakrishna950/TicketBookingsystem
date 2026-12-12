import type { AuthResponse } from '../types'
import { apiRequest } from './client'

export const login = (email: string, password: string) =>
  apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } })

export const register = (name: string, email: string, password: string) =>
  apiRequest<AuthResponse>('/api/auth/register', { method: 'POST', body: { name, email, password } })
