import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'
import type { UserRole } from '../types/api'

export function ProtectedRoute({ role }: { role?: UserRole }) {
  const { isAuthenticated, user } = useAuth()

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'LIBRARIAN' ? '/librarian' : '/student'} replace />
  }

  return <Outlet />
}
