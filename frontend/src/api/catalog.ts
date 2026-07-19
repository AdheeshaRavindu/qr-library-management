import { api } from './client'
import type { ApiResponse, Category, PageResponse, Shelf, UserSummary } from '../types/api'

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

export async function listUsers(role?: string): Promise<UserSummary[]> {
  const { data } = await api.get<ApiResponse<PageResponse<UserSummary>>>('/api/users', {
    params: { role, size: 100 },
  })
  return data.data.content
}
