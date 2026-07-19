import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { STORAGE_KEY } from '../../api/client'
import { copyQrUrl, createBook, createCopy, deleteCopy, getCopies, searchBooks } from '../../api/books'
import { listCategories, listShelves } from '../../api/catalog'
import { getErrorMessage } from '../../api/client'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import type { BookCopy, BookTitle } from '../../types/api'

export function BooksPage() {
  const toast = useToast()
  const qc = useQueryClient()
  const [selected, setSelected] = useState<BookTitle | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    isbn: '',
    title: '',
    author: '',
    publisher: '',
    language: 'English',
    description: '',
    categoryId: '',
  })

  const books = useQuery({
    queryKey: ['librarian-books'],
    queryFn: () => searchBooks({ page: 0, size: 50 }),
  })
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const shelves = useQuery({ queryKey: ['shelves'], queryFn: listShelves })
  const copies = useQuery({
    queryKey: ['copies', selected?.id],
    queryFn: () => getCopies(selected!.id),
    enabled: !!selected,
  })

  const createTitle = useMutation({
    mutationFn: () =>
      createBook({
        isbn: form.isbn,
        title: form.title,
        author: form.author,
        publisher: form.publisher || undefined,
        language: form.language || undefined,
        description: form.description || undefined,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
      }),
    onSuccess: () => {
      toast.push('Title created', 'success')
      setShowForm(false)
      setForm({
        isbn: '',
        title: '',
        author: '',
        publisher: '',
        language: 'English',
        description: '',
        categoryId: '',
      })
      qc.invalidateQueries({ queryKey: ['librarian-books'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  const addCopy = useMutation({
    mutationFn: (shelf?: { id: number; code: string }) =>
      createCopy(selected!.id, {
        shelfId: shelf?.id ?? null,
        shelfCode: shelf?.code ?? null,
        status: 'AVAILABLE',
      }),
    onSuccess: (copy) => {
      toast.push(`Copy ${copy.copyCode} created`, 'success')
      qc.invalidateQueries({ queryKey: ['copies', selected?.id] })
      qc.invalidateQueries({ queryKey: ['librarian-books'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  const removeCopy = useMutation({
    mutationFn: (copyId: number) => deleteCopy(copyId),
    onSuccess: () => {
      toast.push('Copy deleted', 'success')
      qc.invalidateQueries({ queryKey: ['copies', selected?.id] })
      qc.invalidateQueries({ queryKey: ['librarian-books'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  return (
    <div>
      <PageHeader
        title="Books"
        subtitle="Manage catalog titles and physical copies with QR codes."
        action={
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-paper"
          >
            {showForm ? 'Close form' : 'Add title'}
          </button>
        }
      />

      {showForm ? (
        <form
          className="mb-6 grid gap-3 rounded-xl border border-forest/10 bg-white p-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault()
            createTitle.mutate()
          }}
        >
          {(['isbn', 'title', 'author', 'publisher', 'language'] as const).map((key) => (
            <input
              key={key}
              required={key === 'isbn' || key === 'title' || key === 'author'}
              className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
              placeholder={key}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            />
          ))}
          <select
            className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
          >
            <option value="">No category</option>
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <textarea
            className="rounded-lg border border-forest/20 px-3 py-2 text-sm sm:col-span-2"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
          <button
            type="submit"
            disabled={createTitle.isPending}
            className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-paper sm:col-span-2"
          >
            Save title
          </button>
        </form>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-xl">Titles</h2>
          {!books.data?.content.length ? (
            <EmptyState title="No titles yet" />
          ) : (
            <ul className="space-y-2">
              {books.data.content.map((book) => (
                <li key={book.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(book)}
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      selected?.id === book.id
                        ? 'border-brass bg-mist/60'
                        : 'border-forest/10 bg-white hover:border-forest/30'
                    }`}
                  >
                    <p className="font-medium">{book.title}</p>
                    <p className="text-sm text-ink/60">
                      {book.author} · {book.availableCopies}/{book.totalCopies} available
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="mb-3 font-display text-xl">
            {selected ? `Copies — ${selected.title}` : 'Select a title'}
          </h2>
          {!selected ? (
            <EmptyState title="Choose a title to manage copies" />
          ) : (
            <>
              <div className="mb-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => addCopy.mutate(undefined)}
                  className="rounded-lg bg-forest px-3 py-2 text-sm font-semibold text-paper"
                >
                  Add copy
                </button>
                {shelves.data?.map((shelf) => (
                  <button
                    key={shelf.id}
                    type="button"
                    onClick={() => addCopy.mutate(shelf)}
                    className="rounded-lg border border-forest/20 px-3 py-2 text-xs font-semibold"
                  >
                    Add on {shelf.code}
                  </button>
                ))}
              </div>
              {!copies.data?.length ? (
                <EmptyState title="No physical copies" hint="Add a copy to generate a QR code." />
              ) : (
                <ul className="space-y-3">
                  {copies.data.map((copy) => (
                    <CopyRow
                      key={copy.id}
                      copy={copy}
                      deleting={removeCopy.isPending}
                      onDelete={() => {
                        if (copy.status === 'BORROWED') {
                          toast.push('Cannot delete a borrowed copy. Return it first.', 'error')
                          return
                        }
                        if (
                          window.confirm(
                            `Delete copy ${copy.copyCode}? This cannot be undone.`,
                          )
                        ) {
                          removeCopy.mutate(copy.id)
                        }
                      }}
                    />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function CopyRow({
  copy,
  onDelete,
  deleting,
}: {
  copy: BookCopy
  onDelete: () => void
  deleting: boolean
}) {
  const token = (() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? (JSON.parse(raw) as { token?: string }).token : undefined
    } catch {
      return undefined
    }
  })()

  const canDelete = copy.status !== 'BORROWED'

  return (
    <li className="rounded-xl border border-forest/10 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{copy.copyCode}</p>
          <p className="text-xs text-ink/50">QR: {copy.qrToken}</p>
          <p className="text-xs font-semibold text-forest">Shelf: {copy.shelfCode || 'Unassigned'}</p>
        </div>
        <StatusBadge status={copy.status} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <img
          src={copyQrUrl(copy.id)}
          alt={`QR for ${copy.copyCode}`}
          className="h-28 w-28 rounded border border-forest/10 bg-mist"
          onError={(e) => {
            const img = e.currentTarget
            if (!token || img.dataset.retried) return
            img.dataset.retried = '1'
            fetch(copyQrUrl(copy.id), { headers: { Authorization: `Bearer ${token}` } })
              .then((r) => r.blob())
              .then((blob) => {
                img.src = URL.createObjectURL(blob)
              })
              .catch(() => undefined)
          }}
        />
        <div className="flex flex-col gap-2">
          <a
            href={copyQrUrl(copy.id)}
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-forest hover:underline"
            onClick={async (e) => {
              if (!token) return
              e.preventDefault()
              const res = await fetch(copyQrUrl(copy.id), {
                headers: { Authorization: `Bearer ${token}` },
              })
              const blob = await res.blob()
              const url = URL.createObjectURL(blob)
              window.open(url, '_blank')
            }}
          >
            Download QR
          </a>
          <button
            type="button"
            disabled={!canDelete || deleting}
            onClick={onDelete}
            className="text-left text-sm font-semibold text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
            title={canDelete ? 'Delete this copy' : 'Return the book before deleting'}
          >
            Delete copy
          </button>
        </div>
      </div>
    </li>
  )
}
