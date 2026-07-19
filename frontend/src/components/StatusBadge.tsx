const styles: Record<string, string> = {
  AVAILABLE: 'bg-forest/15 text-forest',
  BORROWED: 'bg-brass/20 text-ink',
  RESERVED: 'bg-mist text-forest-deep',
  LOST: 'bg-danger/15 text-danger',
  ACTIVE: 'bg-forest/15 text-forest',
  RETURNED: 'bg-mist text-ink/70',
  OVERDUE: 'bg-danger/15 text-danger',
  WAITING: 'bg-brass/20 text-ink',
  READY: 'bg-forest/15 text-forest',
  CANCELLED: 'bg-mist text-ink/50',
  UNREAD: 'bg-brass/25 text-ink',
  READ: 'bg-mist text-ink/60',
  PENDING: 'bg-brass/25 text-ink',
  APPROVED: 'bg-forest/15 text-forest',
  REJECTED: 'bg-danger/15 text-danger',
  FULFILLED: 'bg-mist text-ink/60',
  EXPIRED: 'bg-mist text-ink/50',
  STUDENT: 'bg-forest/10 text-forest',
  LIBRARIAN: 'bg-brass/20 text-ink',
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ${
        styles[status] ?? 'bg-mist text-ink'
      }`}
    >
      {status}
    </span>
  )
}
