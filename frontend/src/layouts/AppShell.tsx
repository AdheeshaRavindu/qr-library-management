import { NavLink, Outlet } from 'react-router-dom'
import campusLogo from '../assets/Campus Logo.png'
import { useAuth } from '../auth/AuthContext'
import { NotificationBell } from '../components/NotificationBell'

interface NavItem {
  to: string
  label: string
}

export function AppShell({
  title,
  nav,
}: {
  title: string
  nav: NavItem[]
}) {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-paper md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-forest/10 bg-ink text-mist md:min-h-screen md:border-b-0 md:border-r md:border-forest/20">
        <div className="px-5 py-6">
          <div className="flex items-center gap-2.5">
            <img src={campusLogo} alt="" className="h-9 w-9 object-contain" />
            <p className="font-display text-lg font-extrabold leading-tight tracking-tight text-danger">
              Horizon Library
            </p>
          </div>
          <p className="mt-2 text-xs uppercase tracking-[0.18em] text-mist/60">{title}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 md:flex-col md:overflow-visible">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to.split('/').length <= 2}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-2 text-sm transition ${
                  isActive ? 'bg-forest text-paper' : 'text-mist/80 hover:bg-forest/40 hover:text-paper'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto hidden border-t border-mist/10 px-5 py-4 md:block">
          <p className="truncate text-sm font-medium text-paper">{user?.fullName}</p>
          <p className="truncate text-xs text-mist/60">{user?.email}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 text-xs font-semibold uppercase tracking-wider text-brass hover:text-paper"
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="px-4 py-6 md:px-8 md:py-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="md:hidden">
            <p className="text-sm font-medium">{user?.fullName}</p>
            <p className="text-xs text-ink/60">{user?.role}</p>
          </div>
          <div className="hidden md:block" />
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell />
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-forest/20 px-3 py-1.5 text-xs font-semibold text-forest md:hidden"
            >
              Sign out
            </button>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  )
}
