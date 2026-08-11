import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { listReservations } from '../../api/borrow'
import { getCopies, searchBooks } from '../../api/books'
import { getErrorMessage } from '../../api/client'
import { listShelves, listUsers } from '../../api/catalog'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import type { BookCopy } from '../../types/api'

const ACTIVE = new Set(['WAITING', 'READY'])
const STATUSES = ['WAITING', 'READY', 'FULFILLED', 'CANCELLED', 'EXPIRED'] as const

function dayKey(value?: string | null): string {
  if (value == null) return ''
  return String(value).slice(0, 10)
}

export function LibrarianReservationsPage() {
  const [showAll, setShowAll] = useState(false)
  const [search, setSearch] = useState('')
  const [titleId, setTitleId] = useState('')
  const [userId, setUserId] = useState('')
  const [status, setStatus] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const query = useQuery({
    queryKey: ['reservations-all'],
    queryFn: () => listReservations(),
  })
  const books = useQuery({
    queryKey: ['reservation-books'],
    queryFn: () => searchBooks({ page: 0, size: 100 }),
  })
  const users = useQuery({ queryKey: ['users'], queryFn: () => listUsers() })
  const shelves = useQuery({ queryKey: ['shelves'], queryFn: listShelves })
  const bookIds = books.data?.content?.map((book) => book.id).join(',') ?? ''
  const copyLocations = useQuery({
    queryKey: ['reservation-copy-locations', bookIds],
    enabled: !!books.data?.content?.length,
    queryFn: async (): Promise<Record<string, BookCopy[]>> => {
      const entries = await Promise.all(
        (books.data?.content ?? []).map(async (book) => {
          const copies = await getCopies(book.id)
          return [String(book.id), copies] as const
        }),
      )
      return Object.fromEntries(entries)
    },
  })

  const bookById = useMemo(
    () => new Map((books.data?.content ?? []).map((book) => [book.id, book])),
    [books.data?.content],
  )
  const userById = useMemo(
    () => new Map((users.data ?? []).map((user) => [user.id, user])),
    [users.data],
  )
  const shelfById = useMemo(
    () => new Map((shelves.data ?? []).map((shelf) => [shelf.id, shelf.code])),
    [shelves.data],
  )
  const normalizedSearch = search.trim().toLowerCase()
  const rows = (query.data ?? []).filter((row) => {
    const book = bookById.get(row.titleId)
    const user = userById.get(row.userId)
    const createdDate = dayKey(row.createdAt)
    const matchesSearch =
      !normalizedSearch ||
      [row.id, row.titleId, row.userId, book?.title, book?.author, user?.fullName, user?.email]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalizedSearch))

    return (
      (showAll || ACTIVE.has(row.status)) &&
      (!titleId || row.titleId === Number(titleId)) &&
      (!userId || row.userId === Number(userId)) &&
      (!status || row.status === status) &&
      (!from || (createdDate && createdDate >= from)) &&
      (!to || (createdDate && createdDate <= to)) &&
      matchesSearch
    )
  })

  return (
    <div>
      <PageHeader
        title="Reservation queue"
        subtitle="Active holds across the collection. Fulfilled rows are hidden unless you show all."
        action={
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="rounded-lg border border-forest/25 px-3 py-2 text-sm font-semibold text-forest"
          >
            {showAll ? 'Show active only' : 'Show all'}
          </button>
        }
      />
      <div className="mb-5 grid gap-3 panel p-4 md:grid-cols-3">
        <input
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm md:col-span-2"
          placeholder="Search title, author, user, email, or ID"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <select
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={titleId}
          onChange={(event) => setTitleId(event.target.value)}
        >
          <option value="">All titles</option>
          {(books.data?.content ?? []).map((book) => (
            <option key={book.id} value={book.id}>
              {book.title}
            </option>
          ))}
        </select>
        <select
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={userId}
          onChange={(event) => setUserId(event.target.value)}
        >
          <option value="">All users</option>
          {(users.data ?? []).map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName} · {user.email}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <input
            aria-label="Created from"
            type="date"
            className="min-w-0 flex-1 rounded-lg border border-forest/20 px-3 py-2 text-sm"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
          />
          <input
            aria-label="Created to"
            type="date"
            className="min-w-0 flex-1 rounded-lg border border-forest/20 px-3 py-2 text-sm"
            value={to}
            onChange={(event) => setTo(event.target.value)}
          />
        </div>
      </div>
      {query.isLoading ? (
        <p className="text-sm text-ink/60">Loading reservations…</p>
      ) : query.isError ? (
        <EmptyState
          title="Couldn’t load reservations"
          hint={getErrorMessage(query.error, 'Check that the API and database are running, then try again.')}
        />
      ) : !rows.length ? (
        <EmptyState
          title={showAll ? 'No reservations' : 'No active holds'}
          hint={showAll ? undefined : 'Toggle “Show all” to see fulfilled or cancelled history.'}
        />
      ) : (
        <div className="overflow-x-auto panel">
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
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-forest/10">
                  <td className="px-4 py-3">{row.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{bookById.get(row.titleId)?.title ?? `#${row.titleId}`}</p>
                    <p className="text-xs text-ink/50">
                      {bookById.get(row.titleId)?.author}
                      {' · '}
                      {[
                        ...new Set(
                          (copyLocations.data?.[String(row.titleId)] ?? [])
                            .map((copy) => copy.shelfCode || shelfById.get(copy.shelfId ?? -1))
                            .filter(Boolean),
                        ),
                      ].join(', ') || 'Shelf unassigned'}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{userById.get(row.userId)?.fullName ?? `#${row.userId}`}</p>
                    <p className="text-xs text-ink/50">{userById.get(row.userId)?.email}</p>
                  </td>
                  <td className="px-4 py-3">{row.queuePosition}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-4 py-3">
                    {row.createdAt ? new Date(row.createdAt).toLocaleString() : '—'}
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
