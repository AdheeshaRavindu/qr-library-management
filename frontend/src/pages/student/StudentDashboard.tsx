import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { borrowHistory, currentBorrows, listNotifications, listReservations } from '../../api/borrow'
import { useAuth } from '../../auth/AuthContext'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'

export function StudentDashboard() {
  const { user } = useAuth()
  const userId = user!.userId

  const current = useQuery({ queryKey: ['current', userId], queryFn: () => currentBorrows(userId) })
  const reservations = useQuery({
    queryKey: ['reservations', userId],
    queryFn: () => listReservations(userId),
  })
  const notifications = useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => listNotifications(userId),
  })
  const history = useQuery({
    queryKey: ['history', userId],
    queryFn: () => borrowHistory(userId),
  })

  const unread = notifications.data?.filter((n) => n.status === 'UNREAD').length ?? 0

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.fullName?.split(' ')[0] ?? 'reader'}`}
        subtitle="Your loans, holds, and library updates in one place."
      />

      <div className="grid gap-3 sm:grid-cols-3 animate-fade-up">
        <Stat label="Currently borrowed" value={current.data?.length ?? 0} to="/student/borrowed" />
        <Stat
          label="Active reservations"
          value={reservations.data?.filter((r) => r.status === 'WAITING' || r.status === 'READY').length ?? 0}
          to="/student/reservations"
        />
        <Stat label="Unread notifications" value={unread} to="/student/notifications" />
      </div>

      <section className="mt-7 animate-fade-up-delay">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">Recent borrows</h2>
          <Link to="/student/books" className="text-sm font-semibold text-forest hover:underline">
            Search catalog
          </Link>
        </div>
        {history.isLoading ? (
          <p className="text-sm text-ink/60">Loading…</p>
        ) : !history.data?.content.length ? (
          <EmptyState title="No borrow history yet" hint="Find a title and ask a librarian to check it out." />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-ink/8 bg-white shadow-sm shadow-ink/5">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-mist/70 text-ink/60">
                <tr>
                  <th className="px-4 py-3 font-medium">Copy</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Due</th>
                </tr>
              </thead>
              <tbody>
                {history.data.content.slice(0, 5).map((row) => (
                  <tr key={row.id} className="border-t border-ink/8">
                    <td className="px-4 py-3 font-medium text-ink">#{row.copyId}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="px-4 py-3 text-ink/70">{new Date(row.dueDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

function Stat({ label, value, to }: { label: string; value: number; to: string }) {
  return (
    <Link
      to={to}
      className="rounded-2xl border border-ink/8 bg-white px-5 py-4 shadow-sm shadow-ink/5 transition hover:border-forest/30 hover:shadow-md hover:shadow-forest/10"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink/45">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-forest">{value}</p>
    </Link>
  )
}
