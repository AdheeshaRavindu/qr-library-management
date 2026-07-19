import { AppShell } from './AppShell'

const nav = [
  { to: '/librarian', label: 'Dashboard' },
  { to: '/librarian/books', label: 'Books' },
  { to: '/librarian/categories', label: 'Categories' },
  { to: '/librarian/shelves', label: 'Shelves' },
  { to: '/librarian/scan/borrow', label: 'Scan borrow' },
  { to: '/librarian/scan/return', label: 'Scan return' },
  { to: '/librarian/circulation', label: 'Circulation' },
  { to: '/librarian/reservations', label: 'Reservations' },
  { to: '/librarian/users', label: 'Users' },
  { to: '/librarian/overdue', label: 'Overdue' },
]

export function LibrarianLayout() {
  return <AppShell title="Librarian" nav={nav} />
}
