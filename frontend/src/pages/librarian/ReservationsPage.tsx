import { useQuery } from '@tanstack/react-query'
import { listReservations } from '../../api/borrow'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'

export function LibrarianReservationsPage() {
  const query = useQuery({
    queryKey: ['reservations-all'],
    queryFn: () => listReservations(),
  })

  return (
    <div>
      <PageHeader title="Reservation queue" subtitle="All holds across the collection." />
      {!query.data?.length ? (
        <EmptyState title="No reservations" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist/60 text-ink/70">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Queue</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {query.data.map((row) => (
                <tr key={row.id} className="border-t border-forest/10">
                  <td className="px-4 py-3">{row.id}</td>
                  <td className="px-4 py-3">#{row.titleId}</td>
                  <td className="px-4 py-3">#{row.userId}</td>
                  <td className="px-4 py-3">{row.queuePosition}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3">{new Date(row.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
