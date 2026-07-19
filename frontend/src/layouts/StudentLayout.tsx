import { AppShell } from './AppShell'

const nav = [
  { to: '/student', label: 'Dashboard' },
  { to: '/student/books', label: 'Search books' },
  { to: '/student/borrowed', label: 'Borrowed' },
  { to: '/student/reservations', label: 'Reservations' },
  { to: '/student/notifications', label: 'Notifications' },
  { to: '/student/profile', label: 'Profile' },
]

export function StudentLayout() {
  return <AppShell title="Student" nav={nav} />
}
