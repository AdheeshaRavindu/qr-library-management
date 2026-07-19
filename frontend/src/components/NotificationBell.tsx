import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { listNotifications, markNotificationRead } from '../api/borrow'
import { useAuth } from '../auth/AuthContext'
import type { NotificationItem } from '../types/api'

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function typeLabel(type: string): string {
  return type.replaceAll('_', ' ').toLowerCase()
}

export function NotificationBell() {
  const { user } = useAuth()
  const userId = user?.userId
  const isStudent = user?.role === 'STUDENT'
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const previousUnread = useRef<number | null>(null)

  const query = useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => listNotifications(userId!),
    enabled: !!userId,
    refetchInterval: 15_000,
  })

  const markRead = useMutation({
    mutationFn: (id: number) => markNotificationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications', userId] }),
  })

  const items = query.data ?? []
  const unread = items.filter((n) => n.status === 'UNREAD')
  const unreadCount = unread.length
  const latest = [...items].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  ).slice(0, 8)

  useEffect(() => {
    if (previousUnread.current !== null && unreadCount > previousUnread.current) {
      const audio = new AudioContext()
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(740, audio.currentTime)
      gain.gain.setValueAtTime(0.0001, audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.22)
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.start()
      oscillator.stop(audio.currentTime + 0.24)
      oscillator.addEventListener('ended', () => void audio.close())
    }
    previousUnread.current = unreadCount
  }, [unreadCount])

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!userId) return null

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        aria-label={unreadCount ? `${unreadCount} unread desk notices` : 'Desk notices'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`relative flex h-11 w-11 items-center justify-center rounded-full bg-forest-deep text-brass shadow-[inset_0_0_0_2px_rgba(184,147,90,0.55)] ring-2 ring-brass/40 transition hover:ring-brass/70 ${
          unreadCount > 0 ? 'animate-desk-pulse' : ''
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <path
            d="M6.5 9.5c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5v3.2l1.4 2.1a.8.8 0 0 1-.7 1.2H6a.8.8 0 0 1-.7-1.2l1.2-2.1V9.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M10 18.2a2 2 0 0 0 4 0"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path d="M9 4.2 12 2.8 15 4.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1 text-[10px] font-bold text-forest-deep">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-40 mt-3 w-[min(22rem,calc(100vw-2rem))] origin-top-right animate-slip-in overflow-hidden rounded-md border border-forest/15 bg-[#fbf7ef] shadow-[0_18px_40px_rgba(20,35,28,0.18)]">
          <div className="flex">
            <div className="w-2 shrink-0 bg-gradient-to-b from-brass via-forest to-forest-deep" aria-hidden />
            <div className="min-w-0 flex-1">
              <header className="border-b border-dashed border-forest/20 px-4 py-3">
                <p className="text-[10px] uppercase tracking-[0.22em] text-forest/55">Circulation desk</p>
                <h2 className="font-display text-xl font-bold text-ink">Desk notices</h2>
              </header>

              <ul className="max-h-80 overflow-y-auto">
                {!latest.length ? (
                  <li className="px-4 py-8 text-center text-sm text-ink/50">No slips on the desk.</li>
                ) : (
                  latest.map((n) => (
                    <NoticeRow
                      key={n.id}
                      notice={n}
                      onSelect={() => {
                        if (n.status === 'UNREAD') markRead.mutate(n.id)
                      }}
                    />
                  ))
                )}
              </ul>

              <footer className="border-t border-dashed border-forest/20 px-4 py-3">
                {isStudent ? (
                  <Link
                    to="/student/notifications"
                    onClick={() => setOpen(false)}
                    className="text-sm font-semibold text-forest hover:underline"
                  >
                    Open full notice board →
                  </Link>
                ) : (
                  <p className="text-xs text-ink/45">
                    {unreadCount
                      ? `${unreadCount} unread · tap a slip to mark read`
                      : 'All clear at the desk'}
                  </p>
                )}
              </footer>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function NoticeRow({
  notice,
  onSelect,
}: {
  notice: NotificationItem
  onSelect: () => void
}) {
  const unread = notice.status === 'UNREAD'
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`w-full border-b border-forest/8 px-4 py-3 text-left transition hover:bg-brass/10 ${
          unread ? 'bg-brass/5' : ''
        }`}
      >
        <div className="mb-1 flex items-center gap-2">
          <span className="rounded bg-forest/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
            {typeLabel(notice.type)}
          </span>
          {unread ? (
            <span className="h-1.5 w-1.5 rounded-full bg-brass" aria-label="Unread" />
          ) : null}
          <span className="ml-auto text-[11px] text-ink/40">{relativeTime(notice.createdAt)}</span>
        </div>
        <p className={`text-sm leading-snug ${unread ? 'font-medium text-ink' : 'text-ink/70'}`}>
          {notice.message}
        </p>
      </button>
    </li>
  )
}
