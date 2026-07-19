import { api } from './client'
import type { ApiResponse, AuthResponse } from '../types/api'

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/google', { idToken })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Login failed')
  }
  return data.data
}

export async function loginWithDevEmail(email: string): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/dev-login', { email })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Dev login failed')
  }
  return data.data
}

export const TEST_STUDENTS = [
  { email: 'student1@test.local', label: 'Test Student One' },
  { email: 'student2@test.local', label: 'Test Student Two' },
] as const
