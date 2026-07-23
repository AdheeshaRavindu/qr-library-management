import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { searchBooks } from '../../api/books'
import { overdueBorrows, listReservations } from '../../api/borrow'
import { listUsers } from '../../api/catalog'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'

export function LibrarianDashboard() {
  const books = useQuery({
    queryKey: ['books-summary'],
    queryFn: () => searchBooks({ page: 0, size: 1 }),
  })
  const overdue = useQuery({ queryKey: ['overdue'], queryFn: overdueBorrows })
  const reservations = useQuery({
    queryKey: ['reservations-all'],
    queryFn: () => listReservations(),
  })
  const users = useQuery({ queryKey: ['users'], queryFn: () => listUsers() })

  const waiting = reservations.data?.filter((r) => r.status === 'WAITING' || r.status === 'READY') ?? []

  return (
    <div>
      <PageHeader
        title="Librarian desk"
        subtitle="Collection health, holds, and overdue loans."
        action={
          <Link
            to="/librarian/scan/borrow"
            className="rounded-xl bg-forest px-4 py-2.5 text-sm font-semibold text-paper shadow-sm shadow-forest/25 hover:bg-forest-deep"
          >
            Open borrow desk
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 animate-fade-up">
        <Stat label="Catalog titles" value={books.data?.totalElements ?? 0} to="/librarian/books" />
        <Stat label="Active holds" value={waiting.length} to="/librarian/reservations" />
        <Stat label="Overdue loans" value={overdue.data?.length ?? 0} to="/librarian/overdue" />
        <Stat label="Registered users" value={users.data?.length ?? 0} to="/librarian/users" />
      </div>

      <section className="mt-7 animate-fade-up-delay">
        <h2 className="mb-3 font-display text-lg font-semibold text-ink">Recent overdue</h2>
        {!overdue.data?.length ? (
          <div className="rounded-2xl border border-ink/8 bg-white px-5 py-8 text-sm text-ink/60 shadow-sm shadow-ink/5">
            No overdue records right now.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-ink/8 bg-white shadow-sm shadow-ink/5">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-mist/70 text-ink/60">
                <tr>
                  <th className="px-4 py-3 font-medium">Borrow #</th>
                  <th className="px-4 py-3 font-medium">Copy</th>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Due</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {overdue.data.slice(0, 8).map((row) => (
                  <tr key={row.id} className="border-t border-ink/8">
                    <td className="px-4 py-3 font-medium text-ink">{row.id}</td>
                    <td className="px-4 py-3">#{row.copyId}</td>
                    <td className="px-4 py-3">#{row.userId}</td>
                    <td className="px-4 py-3 text-ink/70">{new Date(row.dueDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={row.status} />
                    </td>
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
