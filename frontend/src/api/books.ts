import { api } from './client'
import type { ApiResponse, BookCopy, BookTitle, PageResponse } from '../types/api'

export async function searchBooks(params: {
  title?: string
  author?: string
  isbn?: string
  page?: number
  size?: number
}): Promise<PageResponse<BookTitle>> {
  const { data } = await api.get<ApiResponse<PageResponse<BookTitle>>>('/api/books', { params })
  return data.data
}

export async function getBook(id: number): Promise<BookTitle> {
  const { data } = await api.get<ApiResponse<BookTitle>>(`/api/books/${id}`)
  return data.data
}

export async function createBook(payload: {
  isbn: string
  title: string
  author: string
  publisher?: string
  edition?: string
  language?: string
  description?: string
  categoryId?: number | null
}): Promise<BookTitle> {
  const { data } = await api.post<ApiResponse<BookTitle>>('/api/books', payload)
  return data.data
}

export async function updateBook(
  id: number,
  payload: {
    isbn: string
    title: string
    author: string
    publisher?: string
    edition?: string
    language?: string
    description?: string
    categoryId?: number | null
  },
): Promise<BookTitle> {
  const { data } = await api.put<ApiResponse<BookTitle>>(`/api/books/${id}`, payload)
  return data.data
}

export async function deleteBook(id: number): Promise<void> {
  await api.delete(`/api/books/${id}`)
}

export async function uploadBookCover(id: number, cover: File): Promise<BookTitle> {
  const form = new FormData()
  form.append('cover', cover)
  const { data } = await api.post<ApiResponse<BookTitle>>(`/api/books/${id}/cover`, form)
  return data.data
}

export function bookCoverUrl(id: number): string {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
  return `${base}/api/books/${id}/cover`
}

export async function getCopies(titleId: number): Promise<BookCopy[]> {
  const { data } = await api.get<ApiResponse<BookCopy[]>>(`/api/books/${titleId}/copies`)
  return data.data
}

export async function createCopy(
  titleId: number,
  payload: { shelfId?: number | null; shelfCode?: string | null; status?: string } = {},
): Promise<BookCopy> {
  const { data } = await api.post<ApiResponse<BookCopy>>(`/api/books/${titleId}/copies`, {
    shelfId: payload.shelfId ?? null,
    shelfCode: payload.shelfCode ?? null,
    status: payload.status ?? 'AVAILABLE',
  })
  return data.data
}

export async function deleteCopy(copyId: number): Promise<void> {
  await api.delete(`/api/copies/${copyId}`)
}

export async function scanCopy(qrToken: string): Promise<BookCopy> {
  const { data } = await api.get<ApiResponse<BookCopy>>(`/api/copies/scan/${encodeURIComponent(qrToken)}`)
  return data.data
}

export function copyQrUrl(copyId: number): string {
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
  return `${base}/api/copies/${copyId}/qr`
}
