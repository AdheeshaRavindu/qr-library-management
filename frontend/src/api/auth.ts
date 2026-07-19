import { api } from './client'
import type { ApiResponse, AuthResponse } from '../types/api'

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/google', { idToken })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Login failed')
  }
  return data.data
}

export async function loginWithEmailPassword(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Login failed')
  }
  return data.data
}

export async function registerStudent(payload: {
  email: string
  password: string
  fullName: string
  age: number
  school: string
  paymentSlip: File
}): Promise<string> {
  const form = new FormData()
  form.append('email', payload.email)
  form.append('password', payload.password)
  form.append('fullName', payload.fullName)
  form.append('age', String(payload.age))
  form.append('school', payload.school)
  form.append('paymentSlip', payload.paymentSlip)

  const { data } = await api.post<ApiResponse<null>>('/auth/register', form, {
    headers: { 'Content-Type': undefined },
  })
  if (!data.success) {
    throw new Error(data.message || 'Registration failed')
  }
  return data.message || 'Registration submitted'
}

export async function loginWithDevEmail(email: string): Promise<AuthResponse> {
  const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/dev-login', { email })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Dev login failed')
  }
  return data.data
}

export const TEST_STUDENTS = [
  { email: 'student1@test.local', label: 'Test Student One', password: 'password123' },
  { email: 'student2@test.local', label: 'Test Student Two', password: 'password123' },
] as const
