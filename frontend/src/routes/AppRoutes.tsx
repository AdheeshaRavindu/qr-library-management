import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '../auth/ProtectedRoute'
import { useAuth } from '../auth/AuthContext'
import { LibrarianLayout } from '../layouts/LibrarianLayout'
import { StudentLayout } from '../layouts/StudentLayout'
import { LoginPage } from '../pages/LoginPage'
import { BookDetailPage } from '../pages/student/BookDetailPage'
import { BookSearchPage } from '../pages/student/BookSearchPage'
import { BorrowedPage } from '../pages/student/BorrowedPage'
import { NotificationsPage } from '../pages/student/NotificationsPage'
import { ProfilePage } from '../pages/student/ProfilePage'
import { ReservationsPage } from '../pages/student/ReservationsPage'
import { StudentDashboard } from '../pages/student/StudentDashboard'
import { BooksPage } from '../pages/librarian/BooksPage'
import { CategoriesPage } from '../pages/librarian/CategoriesPage'
import { CirculationPage } from '../pages/librarian/CirculationPage'
import { LibrarianDashboard } from '../pages/librarian/LibrarianDashboard'
import { OverduePage } from '../pages/librarian/OverduePage'
import { LibrarianReservationsPage } from '../pages/librarian/ReservationsPage'
import { ScanBorrowPage } from '../pages/librarian/ScanBorrowPage'
import { ScanReturnPage } from '../pages/librarian/ScanReturnPage'
import { ShelvesPage } from '../pages/librarian/ShelvesPage'
import { UsersPage } from '../pages/librarian/UsersPage'

function HomeRedirect() {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />
  return <Navigate to={user.role === 'LIBRARIAN' ? '/librarian' : '/student'} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<LoginPage initialMode="register" />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<ProtectedRoute role="STUDENT" />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="books" element={<BookSearchPage />} />
          <Route path="books/:id" element={<BookDetailPage />} />
          <Route path="borrowed" element={<BorrowedPage />} />
          <Route path="reservations" element={<ReservationsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="LIBRARIAN" />}>
        <Route path="/librarian" element={<LibrarianLayout />}>
          <Route index element={<LibrarianDashboard />} />
          <Route path="books" element={<BooksPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="shelves" element={<ShelvesPage />} />
          <Route path="scan/borrow" element={<ScanBorrowPage />} />
          <Route path="scan/return" element={<ScanReturnPage />} />
          <Route path="circulation" element={<CirculationPage />} />
          <Route path="reservations" element={<LibrarianReservationsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="overdue" element={<OverduePage />} />
        </Route>
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  )
}
