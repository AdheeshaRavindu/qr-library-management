import { useQuery } from '@tanstack/react-query'
import { overdueBorrows } from '../../api/borrow'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'

export function OverduePage() {
  const query = useQuery({ queryKey: ['overdue'], queryFn: overdueBorrows })

  return (
    <div>
      <PageHeader title="Overdue books" subtitle="Active loans past their due date." />
      {!query.data?.length ? (
        <EmptyState title="No overdue loans" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist/60 text-ink/70">
              <tr>
                <th className="px-4 py-3 font-medium">Borrow #</th>
                <th className="px-4 py-3 font-medium">Copy</th>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Borrowed</th>
                <th className="px-4 py-3 font-medium">Due</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {query.data.map((row) => (
                <tr key={row.id} className="border-t border-forest/10">
                  <td className="px-4 py-3">{row.id}</td>
                  <td className="px-4 py-3">#{row.copyId}</td>
                  <td className="px-4 py-3">#{row.userId}</td>
                  <td className="px-4 py-3">{new Date(row.borrowedAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{new Date(row.dueDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
