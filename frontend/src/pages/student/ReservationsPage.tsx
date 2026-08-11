import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelReservation, listReservations } from '../../api/borrow'
import { getCopies, searchBooks } from '../../api/books'
import { getErrorMessage } from '../../api/client'
import { listShelves } from '../../api/catalog'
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
  const books = useQuery({ queryKey: ['reservation-books'], queryFn: () => searchBooks({ page: 0, size: 100 }) })
  const shelves = useQuery({ queryKey: ['shelves'], queryFn: listShelves })
  const bookIds = books.data?.content?.map((book) => book.id).join(',') ?? ''
  const copyLocations = useQuery({
    queryKey: ['reservation-copy-locations', bookIds],
    enabled: !!books.data?.content?.length,
    queryFn: async () => {
      const entries = await Promise.all(
        (books.data?.content ?? []).map(async (book) => {
          const copies = await getCopies(book.id)
          return [String(book.id), copies] as const
        }),
      )
      return Object.fromEntries(entries)
    },
  })

  const cancel = useMutation({
    mutationFn: (id: number) => cancelReservation(id),
    onSuccess: () => {
      toast.push('Reservation cancelled', 'success')
      qc.invalidateQueries({ queryKey: ['reservations', userId] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })
  const bookById = new Map((books.data?.content ?? []).map((book) => [book.id, book]))
  const shelfById = new Map((shelves.data ?? []).map((shelf) => [shelf.id, shelf.code]))

  return (
    <div>
      <PageHeader title="My reservations" subtitle="Queue position and hold status." />
      {query.isLoading ? (
        <p className="text-sm text-ink/60">Loading reservations…</p>
      ) : query.isError ? (
        <EmptyState
          title="Couldn’t load reservations"
          hint={getErrorMessage(query.error, 'Check that the API is running, then try again.')}
        />
      ) : !query.data?.length ? (
        <EmptyState title="No reservations" hint="Reserve a title from the catalog when copies are out." />
      ) : (
        <div className="overflow-x-auto panel">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist/60 text-ink/70">
              <tr>
                <th className="px-4 py-3 font-medium">Title / shelf</th>
                <th className="px-4 py-3 font-medium">Queue</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {query.data.map((row) => (
                <tr key={row.id} className="border-t border-forest/10">
                  <td className="px-4 py-3">
                    <p className="font-medium">{bookById.get(row.titleId)?.title ?? `#${row.titleId}`}</p>
                    <p className="text-xs text-ink/50">
                      {[...new Set(
                        (copyLocations.data?.[String(row.titleId)] ?? [])
                          .map((copy) => copy.shelfCode || shelfById.get(copy.shelfId ?? -1))
                          .filter(Boolean),
                      )].join(', ') || 'Shelf to be assigned'}
                    </p>
                  </td>
                  <td className="px-4 py-3">{row.queuePosition}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3">
                    {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}
                  </td>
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
