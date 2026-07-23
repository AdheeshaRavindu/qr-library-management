import { AppShell, type NavSection } from './AppShell'

const sections: NavSection[] = [
  {
    title: 'Main menu',
    items: [
      { to: '/librarian', label: 'Dashboard', icon: 'overview', end: true },
      { to: '/librarian/books', label: 'Books', icon: 'books' },
      { to: '/librarian/categories', label: 'Categories', icon: 'categories' },
      { to: '/librarian/shelves', label: 'Shelves', icon: 'shelves' },
    ],
  },
  {
    title: 'Circulation',
    items: [
      { to: '/librarian/scan/borrow', label: 'Scan borrow', icon: 'scanBorrow' },
      { to: '/librarian/scan/return', label: 'Scan return', icon: 'scanReturn' },
      { to: '/librarian/circulation', label: 'Circulation', icon: 'circulation' },
      { to: '/librarian/reservations', label: 'Reservations', icon: 'reservations' },
    ],
  },
  {
    title: 'Management',
    items: [
      { to: '/librarian/users', label: 'Users', icon: 'users' },
      { to: '/librarian/overdue', label: 'Overdue', icon: 'overdue' },
    ],
  },
]

export function LibrarianLayout() {
  return <AppShell title="Librarian" sections={sections} />
}
