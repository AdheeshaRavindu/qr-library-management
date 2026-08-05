export type UserRole = 'STUDENT' | 'LIBRARIAN'
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface AuthResponse {
  token: string
  tokenType: string
  userId: number
  email: string
  fullName: string
  role: UserRole
}

export interface AuthUser {
  token: string
  userId: number
  email: string
  fullName: string
  role: UserRole
}

export interface BookTitle {
  id: number
  isbn: string
  title: string
  author: string
  publisher?: string
  edition?: string
  language?: string
  description?: string
  categoryId?: number
  categoryName?: string
  availableCopies: number
  totalCopies: number
  hasCoverImage?: boolean
  createdAt?: string
}

export interface BookCopy {
  id: number
  copyCode: string
  qrToken: string
  titleId: number
  title: string
  author: string
  isbn: string
  shelfId?: number
  shelfCode?: string
  status: 'AVAILABLE' | 'BORROWED' | 'RESERVED' | 'LOST'
  createdAt?: string
}

export interface Category {
  id: number
  name: string
  description?: string
  createdAt?: string
}

export interface Shelf {
  id: number
  code: string
  floor: number
  section?: string
  capacity?: number
  description?: string
  createdAt?: string
}

export interface UserSummary {
  id: number
  googleId?: string
  fullName: string
  email: string
  phone?: string
  age?: number
  school?: string
  approvalStatus?: ApprovalStatus
  hasPaymentSlip?: boolean
  role: UserRole
  createdAt?: string
}

export interface BorrowRecord {
  id: number
  copyId: number
  titleId: number
  userId: number
  status: 'ACTIVE' | 'RETURNED' | 'OVERDUE'
  borrowedAt: string
  dueDate: string
  returnedAt?: string
}

export interface UserBorrowStats {
  userId: number
  totalBorrowed: number
  activeBorrowed: number
  returned: number
  overdue: number
}

export interface Reservation {
  id: number
  titleId: number
  userId: number
  status: 'WAITING' | 'READY' | 'FULFILLED' | 'CANCELLED' | 'EXPIRED'
  queuePosition: number
  createdAt: string
}

export interface NotificationItem {
  id: number
  userId: number
  type: string
  message: string
  status: 'UNREAD' | 'READ'
  createdAt: string
}
