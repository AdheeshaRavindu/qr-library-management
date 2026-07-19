import { api } from './client'
import type {
  ApiResponse,
  BorrowRecord,
  NotificationItem,
  PageResponse,
  Reservation,
  UserBorrowStats,
} from '../types/api'

export async function borrowBook(
  payload: { copyId: number; userId: number },
  idempotencyKey?: string,
): Promise<BorrowRecord> {
  const { data } = await api.post<ApiResponse<BorrowRecord>>(
    '/api/borrow',
    payload,
    idempotencyKey ? { headers: { 'Idempotency-Key': idempotencyKey } } : undefined,
  )
  return data.data
}

export async function returnBook(copyId: number): Promise<BorrowRecord> {
  const { data } = await api.post<ApiResponse<BorrowRecord>>('/api/return', { copyId })
  return data.data
}

export async function currentBorrows(userId: number): Promise<BorrowRecord[]> {
  const { data } = await api.get<ApiResponse<BorrowRecord[]>>('/api/borrow/current', {
    params: { userId },
  })
  return data.data
}

export async function borrowHistory(userId: number): Promise<PageResponse<BorrowRecord>> {
  const { data } = await api.get<ApiResponse<PageResponse<BorrowRecord>>>('/api/borrow/history', {
    params: { userId, size: 50 },
  })
  return data.data
}

export async function circulationRecords(params: {
  userId?: number
  status?: 'ACTIVE' | 'RETURNED'
  from?: string
  to?: string
} = {}): Promise<PageResponse<BorrowRecord>> {
  const { data } = await api.get<ApiResponse<PageResponse<BorrowRecord>>>('/api/borrow/records', {
    params: { ...params, page: 0, size: 100, to: params.to ? `${params.to}T23:59:59Z` : undefined },
  })
  return data.data
}

export async function userBorrowStats(): Promise<UserBorrowStats[]> {
  const { data } = await api.get<ApiResponse<UserBorrowStats[]>>('/api/borrow/user-stats')
  return data.data
}

export async function overdueBorrows(): Promise<BorrowRecord[]> {
  const { data } = await api.get<ApiResponse<BorrowRecord[]>>('/api/borrow/overdue')
  return data.data
}

export async function createReservation(payload: {
  titleId: number
  userId: number
}): Promise<Reservation> {
  const { data } = await api.post<ApiResponse<Reservation>>('/api/reservations', payload)
  return data.data
}

export async function listReservations(userId?: number): Promise<Reservation[]> {
  const { data } = await api.get<ApiResponse<Reservation[]>>('/api/reservations', {
    params: userId ? { userId } : undefined,
  })
  return data.data
}

export async function cancelReservation(id: number): Promise<Reservation> {
  const { data } = await api.delete<ApiResponse<Reservation>>(`/api/reservations/${id}`)
  return data.data
}

export async function listNotifications(userId: number): Promise<NotificationItem[]> {
  const { data } = await api.get<ApiResponse<NotificationItem[]>>('/api/notifications', {
    params: { userId },
  })
  return data.data
}

export async function markNotificationRead(id: number): Promise<NotificationItem> {
  const { data } = await api.patch<ApiResponse<NotificationItem>>(`/api/notifications/${id}/read`)
  return data.data
}
