import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import campusLogo from '../assets/Campus Logo.png'
import { useAuth } from '../auth/AuthContext'
import { NotificationBell } from '../components/NotificationBell'
import { NavIcon, type NavIconName } from '../components/NavIcons'

export interface NavItem {
  to: string
  label: string
  icon: NavIconName
  end?: boolean
}

export interface NavSection {
  title: string
  items: NavItem[]
}

function initials(name?: string | null, email?: string | null) {
  if (name?.trim()) {
    const parts = name.trim().split(/\s+/)
    return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || 'U'
  }
  return (email?.[0] ?? 'U').toUpperCase()
}

function SidebarNav({
  sections,
  onNavigate,
}: {
  sections: NavSection[]
  onNavigate?: () => void
}) {
  return (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-2">
      {sections.map((section, index) => (
        <div key={section.title}>
          {index > 0 ? <div className="mb-4 border-t border-ink/8" /> : null}
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
            {section.title}
          </p>
          <ul className="space-y-1">
            {section.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end ?? item.to.split('/').length <= 2}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-forest text-paper shadow-sm shadow-forest/20'
                        : 'text-ink/70 hover:bg-mist hover:text-ink'
                    }`
                  }
                >
                  <NavIcon name={item.icon} className="h-[18px] w-[18px]" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function SidebarChrome({
  title,
  sections,
  onNavigate,
}: {
  title: string
  sections: NavSection[]
  onNavigate?: () => void
}) {
  const { user, logout } = useAuth()

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-start justify-between gap-2 px-5 pb-4 pt-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src={campusLogo} alt="" className="h-10 w-10 shrink-0 object-contain" />
          <div className="min-w-0">
            <p className="truncate font-display text-base font-extrabold leading-tight tracking-tight text-danger">
              Horizon Library
            </p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
              {title}
            </p>
          </div>
        </div>
      </div>

      <SidebarNav sections={sections} onNavigate={onNavigate} />

      <div className="mt-auto space-y-2 border-t border-ink/8 p-3">
        <button
          type="button"
          onClick={() => {
            onNavigate?.()
            logout()
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/70 transition hover:bg-danger/10 hover:text-danger"
        >
          <NavIcon name="logout" className="h-[18px] w-[18px]" />
          Log out
        </button>
        <div className="flex items-center gap-3 rounded-2xl bg-mist/80 px-3 py-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-bold text-paper">
            {initials(user?.fullName, user?.email)}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{user?.fullName}</p>
            <p className="truncate text-xs text-ink/50">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function AppShell({
  title,
  sections,
}: {
  title: string
  sections: NavSection[]
}) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <div className="min-h-dvh bg-mist md:grid md:grid-cols-[260px_1fr]">
      <aside className="hidden border-r border-ink/8 bg-white md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <SidebarChrome title={title} sections={sections} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(100%,280px)] flex-col bg-white shadow-xl">
            <div className="flex justify-end px-3 pt-3">
              <button
                type="button"
                className="rounded-lg p-2 text-ink/70 hover:bg-mist"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <NavIcon name="close" />
              </button>
            </div>
            <SidebarChrome title={title} sections={sections} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-ink/8 bg-white/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-lg p-2 text-ink/70 hover:bg-mist md:hidden"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <NavIcon name="menu" />
            </button>
            <div className="md:hidden">
              <p className="text-sm font-semibold text-ink">Horizon Library</p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-forest">{title}</p>
            </div>
            <p className="hidden text-sm text-ink/50 md:block">University library desk</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
          </div>
        </header>

        <main className="flex-1 px-4 py-5 md:px-8 md:py-7">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
