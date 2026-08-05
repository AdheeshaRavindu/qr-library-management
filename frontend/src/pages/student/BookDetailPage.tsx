import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { getBook, getCopies } from '../../api/books'
import { createReservation } from '../../api/borrow'
import { getErrorMessage } from '../../api/client'
import { listShelves } from '../../api/catalog'
import { useAuth } from '../../auth/AuthContext'
import { BookCoverImage } from '../../components/BookCoverImage'
import { PageHeader } from '../../components/PageHeader'
import { useToast } from '../../components/Toast'

export function BookDetailPage() {
  const { id } = useParams()
  const titleId = Number(id)
  const { user } = useAuth()
  const toast = useToast()
  const qc = useQueryClient()

  const book = useQuery({
    queryKey: ['book', titleId],
    queryFn: () => getBook(titleId),
    enabled: Number.isFinite(titleId),
  })
  const copies = useQuery({
    queryKey: ['book-copies', titleId],
    queryFn: () => getCopies(titleId),
    enabled: Number.isFinite(titleId),
  })
  const shelves = useQuery({ queryKey: ['shelves'], queryFn: listShelves })

  const reserve = useMutation({
    mutationFn: () => createReservation({ titleId, userId: user!.userId }),
    onSuccess: () => {
      toast.push('Reservation created', 'success')
      qc.invalidateQueries({ queryKey: ['reservations'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  if (book.isLoading) return <p className="text-sm text-ink/60">Loading…</p>
  if (!book.data) return <p className="text-sm text-danger">Book not found</p>

  const b = book.data
  const shelfById = new Map(shelves.data?.map((shelf) => [shelf.id, shelf.code]) ?? [])
  const locations = [...new Set((copies.data ?? []).map((copy) => copy.shelfCode || shelfById.get(copy.shelfId ?? -1)).filter(Boolean))]

  return (
    <div>
      <PageHeader
        title={b.title}
        subtitle={`by ${b.author}`}
        action={
          <Link to="/student/books" className="text-sm font-semibold text-forest hover:underline">
            Back to search
          </Link>
        }
      />

      <div className="max-w-2xl space-y-4 panel p-6 animate-fade-up">
        {b.hasCoverImage ? (
          <BookCoverImage
            titleId={b.id}
            alt={`Cover of ${b.title}`}
            className="mx-auto h-56 w-40 rounded-lg border border-forest/10 object-cover shadow-sm sm:mx-0"
          />
        ) : null}
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <Field label="ISBN" value={b.isbn} />
          <Field label="Category" value={b.categoryName || '—'} />
          <Field label="Language" value={b.language || '—'} />
          <Field label="Publisher" value={b.publisher || '—'} />
          <Field label="Available copies" value={`${b.availableCopies} / ${b.totalCopies}`} />
          <Field label="Shelf location" value={locations.join(', ') || 'Ask the circulation desk'} />
          <Field label="Edition" value={b.edition || '—'} />
        </dl>
        {b.description ? <p className="text-sm leading-relaxed text-ink/75">{b.description}</p> : null}

        <button
          type="button"
          disabled={reserve.isPending}
          onClick={() => reserve.mutate()}
          className="rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-forest-deep disabled:opacity-50"
        >
          {reserve.isPending ? 'Reserving…' : 'Reserve this title'}
        </button>
        <p className="text-xs text-ink/50">
          Reservations queue when copies are out. A librarian will check out a physical copy for you.
        </p>
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider text-ink/45">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  )
}
