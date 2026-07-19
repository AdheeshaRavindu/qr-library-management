import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listNotifications, markNotificationRead } from '../../api/borrow'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'

export function NotificationsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const qc = useQueryClient()
  const userId = user!.userId

  const query = useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => listNotifications(userId),
  })

  const markRead = useMutation({
    mutationFn: (id: number) => markNotificationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications', userId] }),
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  return (
    <div>
      <PageHeader title="Notifications" subtitle="Borrow, return, and reservation updates." />
      {!query.data?.length ? (
        <EmptyState title="Inbox is empty" />
      ) : (
        <ul className="space-y-3">
          {query.data.map((n) => (
            <li
              key={n.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-forest/10 bg-white px-4 py-3"
            >
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <StatusBadge status={n.status} />
                  <span className="text-xs uppercase tracking-wider text-ink/45">{n.type}</span>
                </div>
                <p className="text-sm">{n.message}</p>
                <p className="mt-1 text-xs text-ink/45">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
              {n.status === 'UNREAD' ? (
                <button
                  type="button"
                  onClick={() => markRead.mutate(n.id)}
                  className="text-sm font-semibold text-forest hover:underline"
                >
                  Mark read
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
