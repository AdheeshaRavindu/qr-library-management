import type { SVGProps } from 'react'

function Icon({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
      {...props}
    />
  )
}

export type NavIconName =
  | 'overview'
  | 'books'
  | 'borrowed'
  | 'reservations'
  | 'notifications'
  | 'profile'
  | 'categories'
  | 'shelves'
  | 'scanBorrow'
  | 'scanReturn'
  | 'circulation'
  | 'users'
  | 'overdue'
  | 'logout'
  | 'menu'
  | 'close'

export function NavIcon({ name, className = 'h-5 w-5' }: { name: NavIconName; className?: string }) {
  switch (name) {
    case 'overview':
      return (
        <Icon className={className}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </Icon>
      )
    case 'books':
      return (
        <Icon className={className}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </Icon>
      )
    case 'borrowed':
      return (
        <Icon className={className}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          <path d="M12 7v6" />
          <path d="M9 10h6" />
        </Icon>
      )
    case 'reservations':
      return (
        <Icon className={className}>
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </Icon>
      )
    case 'notifications':
      return (
        <Icon className={className}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.7 1.7 0 0 0 3.4 0" />
        </Icon>
      )
    case 'profile':
      return (
        <Icon className={className}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 20a8 8 0 0 1 16 0" />
        </Icon>
      )
    case 'categories':
      return (
        <Icon className={className}>
          <path d="M4 6h16M4 12h16M4 18h10" />
        </Icon>
      )
    case 'shelves':
      return (
        <Icon className={className}>
          <path d="M3 6h18M3 12h18M3 18h18" />
          <path d="M7 6v12M12 6v12M17 6v12" />
        </Icon>
      )
    case 'scanBorrow':
      return (
        <Icon className={className}>
          <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
          <path d="M8 12h8M12 8v8" />
        </Icon>
      )
    case 'scanReturn':
      return (
        <Icon className={className}>
          <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
          <path d="M8 12h8" />
        </Icon>
      )
    case 'circulation':
      return (
        <Icon className={className}>
          <path d="M17 1l4 4-4 4" />
          <path d="M3 11V9a4 4 0 0 1 4-4h14" />
          <path d="M7 23l-4-4 4-4" />
          <path d="M21 13v2a4 4 0 0 1-4 4H3" />
        </Icon>
      )
    case 'users':
      return (
        <Icon className={className}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </Icon>
      )
    case 'overdue':
      return (
        <Icon className={className}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </Icon>
      )
    case 'logout':
      return (
        <Icon className={className}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <path d="M16 17l5-5-5-5M21 12H9" />
        </Icon>
      )
    case 'menu':
      return (
        <Icon className={className}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </Icon>
      )
    case 'close':
      return (
        <Icon className={className}>
          <path d="M18 6L6 18M6 6l12 12" />
        </Icon>
      )
  }
}
