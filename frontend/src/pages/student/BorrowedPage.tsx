import { useQuery } from '@tanstack/react-query'
import { borrowHistory, currentBorrows } from '../../api/borrow'
import { useAuth } from '../../auth/AuthContext'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'

export function BorrowedPage() {
  const { user } = useAuth()
  const userId = user!.userId

  const current = useQuery({ queryKey: ['current', userId], queryFn: () => currentBorrows(userId) })
  const history = useQuery({
    queryKey: ['history', userId],
    queryFn: () => borrowHistory(userId),
  })

  return (
    <div>
      <PageHeader title="My borrowed books" subtitle="Active loans and recent history." />

      <section className="mb-8">
        <h2 className="mb-3 font-display text-xl">Currently out</h2>
        {!current.data?.length ? (
          <EmptyState title="Nothing checked out" />
        ) : (
          <BorrowTable rows={current.data} />
        )}
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl">History</h2>
        {!history.data?.content.length ? (
          <EmptyState title="No history yet" />
        ) : (
          <BorrowTable rows={history.data.content} />
        )}
      </section>
    </div>
  )
}

function BorrowTable({
  rows,
}: {
  rows: Array<{
    id: number
    copyId: number
    status: string
    borrowedAt: string
    dueDate: string
    returnedAt?: string
  }>
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-mist/60 text-ink/70">
          <tr>
            <th className="px-4 py-3 font-medium">Copy</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Borrowed</th>
            <th className="px-4 py-3 font-medium">Due</th>
            <th className="px-4 py-3 font-medium">Returned</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-forest/10">
              <td className="px-4 py-3">#{row.copyId}</td>
              <td className="px-4 py-3">
                <StatusBadge status={row.status} />
              </td>
              <td className="px-4 py-3">{new Date(row.borrowedAt).toLocaleDateString()}</td>
              <td className="px-4 py-3">{new Date(row.dueDate).toLocaleDateString()}</td>
              <td className="px-4 py-3">
                {row.returnedAt ? new Date(row.returnedAt).toLocaleDateString() : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
