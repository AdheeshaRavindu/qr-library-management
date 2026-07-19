import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { getBook } from '../../api/books'
import { createReservation } from '../../api/borrow'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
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

      <div className="max-w-2xl space-y-4 rounded-xl border border-forest/10 bg-white p-6 animate-fade-up">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <Field label="ISBN" value={b.isbn} />
          <Field label="Category" value={b.categoryName || '—'} />
          <Field label="Language" value={b.language || '—'} />
          <Field label="Publisher" value={b.publisher || '—'} />
          <Field label="Available copies" value={`${b.availableCopies} / ${b.totalCopies}`} />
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
