import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { circulationRecords } from '../../api/borrow'
import { searchBooks } from '../../api/books'
import { listUsers } from '../../api/catalog'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'

export function CirculationPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<'ACTIVE' | 'RETURNED' | ''>('')
  const [userId, setUserId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const records = useQuery({
    queryKey: ['circulation', status, userId, from, to],
    queryFn: () => circulationRecords({
      status: status || undefined,
      userId: userId ? Number(userId) : undefined,
      from: from ? `${from}T00:00:00Z` : undefined,
      to,
    }),
  })
  const books = useQuery({ queryKey: ['circulation-books'], queryFn: () => searchBooks({ page: 0, size: 100 }) })
  const users = useQuery({ queryKey: ['users'], queryFn: () => listUsers() })
  const bookById = new Map(books.data?.content.map((book) => [book.id, book]) ?? [])
  const userById = new Map(users.data?.map((user) => [user.id, user]) ?? [])
  const needle = search.trim().toLowerCase()
  const rows = (records.data?.content ?? []).filter((row) => {
    const book = bookById.get(row.titleId)
    const user = userById.get(row.userId)
    return !needle || [row.id, row.copyId, book?.title, book?.author, user?.fullName, user?.email]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle))
  })

  return (
    <div>
      <PageHeader title="Circulation" subtitle="Search active loans and completed returns from one desk." />
      <div className="mb-5 grid gap-3 rounded-xl border border-forest/10 bg-white p-4 md:grid-cols-3">
        <input className="rounded-lg border border-forest/20 px-3 py-2 text-sm md:col-span-2" placeholder="Search title, author, borrower, copy, or record ID" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className="rounded-lg border border-forest/20 px-3 py-2 text-sm" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
          <option value="">All circulation</option>
          <option value="ACTIVE">Active loans</option>
          <option value="RETURNED">Returned</option>
        </select>
        <select className="rounded-lg border border-forest/20 px-3 py-2 text-sm" value={userId} onChange={(event) => setUserId(event.target.value)}>
          <option value="">All borrowers</option>
          {users.data?.map((user) => <option key={user.id} value={user.id}>{user.fullName} · {user.email}</option>)}
        </select>
        <input aria-label="Borrowed from" type="date" className="rounded-lg border border-forest/20 px-3 py-2 text-sm" value={from} onChange={(event) => setFrom(event.target.value)} />
        <input aria-label="Borrowed to" type="date" className="rounded-lg border border-forest/20 px-3 py-2 text-sm" value={to} onChange={(event) => setTo(event.target.value)} />
      </div>
      {!rows.length ? <EmptyState title="No circulation records match these filters" /> : (
        <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist/60 text-ink/70"><tr>
              <th className="px-4 py-3 font-medium">Book / copy</th><th className="px-4 py-3 font-medium">Borrower</th>
              <th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Borrowed</th>
              <th className="px-4 py-3 font-medium">Due</th><th className="px-4 py-3 font-medium">Returned</th>
            </tr></thead>
            <tbody>{rows.map((row) => {
              const book = bookById.get(row.titleId)
              const user = userById.get(row.userId)
              return <tr key={row.id} className="border-t border-forest/10">
                <td className="px-4 py-3"><p className="font-medium">{book?.title ?? `Title #${row.titleId}`}</p><p className="text-xs text-ink/50">Copy #{row.copyId} · Record #{row.id}</p></td>
                <td className="px-4 py-3"><p className="font-medium">{user?.fullName ?? `User #${row.userId}`}</p><p className="text-xs text-ink/50">{user?.email}</p></td>
                <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                <td className="px-4 py-3">{new Date(row.borrowedAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">{new Date(row.dueDate).toLocaleDateString()}</td>
                <td className="px-4 py-3">{row.returnedAt ? new Date(row.returnedAt).toLocaleDateString() : '—'}</td>
              </tr>
            })}</tbody>
          </table>
        </div>
      )}
    </div>
  )
}
