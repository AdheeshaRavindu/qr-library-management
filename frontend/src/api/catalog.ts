import { api, STORAGE_KEY } from './client'
import type { ApiResponse, ApprovalStatus, Category, PageResponse, Shelf, UserSummary } from '../types/api'

export async function listCategories(): Promise<Category[]> {
  const { data } = await api.get<ApiResponse<Category[]>>('/api/categories')
  return data.data
}

export async function createCategory(payload: { name: string; description?: string }): Promise<Category> {
  const { data } = await api.post<ApiResponse<Category>>('/api/categories', payload)
  return data.data
}

export async function updateCategory(
  id: number,
  payload: { name: string; description?: string },
): Promise<Category> {
  const { data } = await api.put<ApiResponse<Category>>(`/api/categories/${id}`, payload)
  return data.data
}

export async function deleteCategory(id: number): Promise<void> {
  await api.delete(`/api/categories/${id}`)
}

export async function listShelves(): Promise<Shelf[]> {
  const { data } = await api.get<ApiResponse<Shelf[]>>('/api/shelves')
  return data.data
}

export async function createShelf(payload: {
  code: string
  floor: number
  section?: string
  capacity?: number
  description?: string
}): Promise<Shelf> {
  const { data } = await api.post<ApiResponse<Shelf>>('/api/shelves', payload)
  return data.data
}

export async function updateShelf(
  id: number,
  payload: {
    code: string
    floor: number
    section?: string
    capacity?: number
    description?: string
  },
): Promise<Shelf> {
  const { data } = await api.put<ApiResponse<Shelf>>(`/api/shelves/${id}`, payload)
  return data.data
}

export async function deleteShelf(id: number): Promise<void> {
  await api.delete(`/api/shelves/${id}`)
}

export async function listUsers(role?: string, approvalStatus?: string): Promise<UserSummary[]> {
  const { data } = await api.get<ApiResponse<PageResponse<UserSummary>>>('/api/users', {
    params: { role, approvalStatus, size: 100 },
  })
  return data.data.content
}

export async function updateUserApproval(
  id: number,
  status: Extract<ApprovalStatus, 'APPROVED' | 'REJECTED'>,
): Promise<UserSummary> {
  const { data } = await api.patch<ApiResponse<UserSummary>>(`/api/users/${id}/approval`, { status })
  return data.data
}

export async function openPaymentSlip(userId: number): Promise<void> {
  const raw = localStorage.getItem(STORAGE_KEY)
  const token = raw ? (JSON.parse(raw) as { token?: string }).token : undefined
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api/users/${userId}/payment-slip`,
    { headers: token ? { Authorization: `Bearer ${token}` } : undefined },
  )
  if (!response.ok) {
    throw new Error('Unable to open payment slip')
  }
  const blob = await response.blob()
  const url = URL.createObjectURL(blob)
  window.open(url, '_blank', 'noopener,noreferrer')
}
