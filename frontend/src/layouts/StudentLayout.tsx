import { AppShell, type NavSection } from './AppShell'

const sections: NavSection[] = [
  {
    title: 'Main menu',
    items: [
      { to: '/student', label: 'Dashboard', icon: 'overview', end: true },
      { to: '/student/books', label: 'Search books', icon: 'books' },
      { to: '/student/borrowed', label: 'Borrowed', icon: 'borrowed' },
      { to: '/student/reservations', label: 'Reservations', icon: 'reservations' },
    ],
  },
  {
    title: 'Updates',
    items: [{ to: '/student/notifications', label: 'Notifications', icon: 'notifications' }],
  },
  {
    title: 'Account',
    items: [{ to: '/student/profile', label: 'Profile', icon: 'profile' }],
  },
]

export function StudentLayout() {
  return <AppShell title="Student" sections={sections} />
}
