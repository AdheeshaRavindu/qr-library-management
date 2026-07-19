import { api } from './client'
import type { ApiResponse, AuthResponse } from '../types/api'

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/google', { idToken })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Login failed')
  }
  return data.data
}
