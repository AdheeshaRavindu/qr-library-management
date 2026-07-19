import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelReservation, listReservations } from '../../api/borrow'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'

export function ReservationsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const qc = useQueryClient()
  const userId = user!.userId

  const query = useQuery({
    queryKey: ['reservations', userId],
    queryFn: () => listReservations(userId),
  })

  const cancel = useMutation({
    mutationFn: (id: number) => cancelReservation(id),
    onSuccess: () => {
      toast.push('Reservation cancelled', 'success')
      qc.invalidateQueries({ queryKey: ['reservations', userId] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  return (
    <div>
      <PageHeader title="My reservations" subtitle="Queue position and hold status." />
      {!query.data?.length ? (
        <EmptyState title="No reservations" hint="Reserve a title from the catalog when copies are out." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist/60 text-ink/70">
              <tr>
                <th className="px-4 py-3 font-medium">Title ID</th>
                <th className="px-4 py-3 font-medium">Queue</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {query.data.map((row) => (
                <tr key={row.id} className="border-t border-forest/10">
                  <td className="px-4 py-3">#{row.titleId}</td>
                  <td className="px-4 py-3">{row.queuePosition}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3">{new Date(row.createdAt).toLocaleString()}</td>
                  <td className="px-4 py-3 text-right">
                    {row.status === 'WAITING' || row.status === 'READY' ? (
                      <button
                        type="button"
                        className="text-sm font-semibold text-danger hover:underline"
                        onClick={() => cancel.mutate(row.id)}
                      >
                        Cancel
                      </button>
                    ) : null}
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
