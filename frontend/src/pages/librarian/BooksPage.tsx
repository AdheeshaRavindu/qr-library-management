import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { STORAGE_KEY } from '../../api/client'
import {
  copyQrUrl,
  createBook,
  createCopy,
  deleteBook,
  deleteCopy,
  getCopies,
  searchBooks,
  uploadBookCover,
} from '../../api/books'
import { listCategories, listShelves } from '../../api/catalog'
import { getErrorMessage } from '../../api/client'
import { BookCoverImage } from '../../components/BookCoverImage'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import type { BookCopy, BookTitle } from '../../types/api'

const PAGE_SIZE = 10

export function BooksPage() {
  const toast = useToast()
  const qc = useQueryClient()
  const [selected, setSelected] = useState<BookTitle | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [titleFilter, setTitleFilter] = useState('')
  const [authorFilter, setAuthorFilter] = useState('')
  const [isbnFilter, setIsbnFilter] = useState('')
  const [page, setPage] = useState(0)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [selectedShelfId, setSelectedShelfId] = useState('')
  const [copyQuantity, setCopyQuantity] = useState(1)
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
    queryKey: ['librarian-books', titleFilter, authorFilter, isbnFilter, page],
    queryFn: () =>
      searchBooks({
        title: titleFilter || undefined,
        author: authorFilter || undefined,
        isbn: isbnFilter || undefined,
        page,
        size: PAGE_SIZE,
      }),
  })
  const categories = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const shelves = useQuery({ queryKey: ['shelves'], queryFn: listShelves })
  const copies = useQuery({
    queryKey: ['copies', selected?.id],
    queryFn: () => getCopies(selected!.id),
    enabled: !!selected,
  })

  const createTitle = useMutation({
    mutationFn: async () => {
      const created = await createBook({
        isbn: form.isbn,
        title: form.title,
        author: form.author,
        publisher: form.publisher || undefined,
        language: form.language || undefined,
        description: form.description || undefined,
        categoryId: form.categoryId ? Number(form.categoryId) : null,
      })
      if (coverFile) {
        await uploadBookCover(created.id, coverFile)
      }
      return created
    },
    onSuccess: () => {
      toast.push(coverFile ? 'Title created with cover' : 'Title created', 'success')
      setShowForm(false)
      setCoverFile(null)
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
    mutationFn: async ({
      shelf,
      quantity,
    }: {
      shelf: { id: number; code: string }
      quantity: number
    }) => {
      const created: BookCopy[] = []
      for (let i = 0; i < quantity; i++) {
        created.push(
          await createCopy(selected!.id, {
            shelfId: shelf.id,
            shelfCode: shelf.code,
            status: 'AVAILABLE',
          }),
        )
      }
      return created
    },
    onSuccess: (created) => {
      const n = created.length
      toast.push(
        n === 1 ? `Copy ${created[0].copyCode} created` : `${n} copies created on shelf ${created[0].shelfCode}`,
        'success',
      )
      qc.invalidateQueries({ queryKey: ['copies', selected?.id] })
      qc.invalidateQueries({ queryKey: ['librarian-books'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  function submitAddCopies() {
    if (!selectedShelfId) {
      toast.push('Select a shelf before adding copies.', 'error')
      return
    }
    const shelf = shelves.data?.find((s) => String(s.id) === selectedShelfId)
    if (!shelf) {
      toast.push('Selected shelf was not found. Refresh and try again.', 'error')
      return
    }
    const quantity = Math.min(20, Math.max(1, Math.floor(copyQuantity) || 1))
    addCopy.mutate({ shelf: { id: shelf.id, code: shelf.code }, quantity })
  }

  function shelfOptionLabel(shelf: { code: string; floor: number; section?: string | null }) {
    const location = [shelf.floor != null ? `Floor ${shelf.floor}` : null, shelf.section || null]
      .filter(Boolean)
      .join(' / ')
    return location ? `${shelf.code} — ${location}` : shelf.code
  }
  const removeCopy = useMutation({
    mutationFn: (copyId: number) => deleteCopy(copyId),
    onSuccess: () => {
      toast.push('Copy deleted', 'success')
      qc.invalidateQueries({ queryKey: ['copies', selected?.id] })
      qc.invalidateQueries({ queryKey: ['librarian-books'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  const removeTitle = useMutation({
    mutationFn: (id: number) => deleteBook(id),
    onSuccess: (_data, id) => {
      toast.push('Title deleted', 'success')
      if (selected?.id === id) setSelected(null)
      qc.invalidateQueries({ queryKey: ['librarian-books'] })
      qc.invalidateQueries({ queryKey: ['copies', id] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  const requestDeleteTitle = (book: BookTitle) => {
    if (book.totalCopies > 0) {
      toast.push('Delete all copies of this title first, then delete the title.', 'error')
      return
    }
    if (window.confirm(`Delete title “${book.title}”? This cannot be undone.`)) {
      removeTitle.mutate(book.id)
    }
  }

  const resetPage = () => setPage(0)
  const totalPages = Math.max(1, books.data?.totalPages ?? 1)
  const noCategories = categories.isSuccess && !categories.data?.length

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

      {noCategories ? (
        <div className="mb-4 rounded-lg border border-brass/40 bg-mist/50 px-4 py-3 text-sm text-ink/80">
          No categories yet —{' '}
          <Link to="/librarian/categories" className="font-semibold text-forest hover:underline">
            add one under Categories
          </Link>
          . Titles can still be saved with no category.
        </div>
      ) : null}

      {showForm ? (
        <form
          className="mb-6 grid gap-3 panel p-4 sm:grid-cols-2"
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
          <label className="flex flex-col gap-1 text-sm sm:col-span-2">
            <span className="font-medium text-ink/70">Cover image (optional, JPEG/PNG)</span>
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="rounded-lg border border-forest/20 px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-mist file:px-3 file:py-1 file:text-sm file:font-semibold"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
            />
            {coverFile ? (
              <span className="text-xs text-ink/50">{coverFile.name}</span>
            ) : (
              <span className="text-xs text-ink/50">You can save a title without a cover.</span>
            )}
          </label>
          <button
            type="submit"
            disabled={createTitle.isPending}
            className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-paper sm:col-span-2"
          >
            Save title
          </button>
        </form>
      ) : null}

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <input
          className="rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm outline-none focus:border-forest"
          placeholder="Title (contains)"
          value={titleFilter}
          onChange={(e) => {
            resetPage()
            setTitleFilter(e.target.value)
          }}
        />
        <input
          className="rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm outline-none focus:border-forest"
          placeholder="Author (contains)"
          value={authorFilter}
          onChange={(e) => {
            resetPage()
            setAuthorFilter(e.target.value)
          }}
        />
        <input
          className="rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm outline-none focus:border-forest"
          placeholder="ISBN (exact)"
          value={isbnFilter}
          onChange={(e) => {
            resetPage()
            setIsbnFilter(e.target.value)
          }}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-xl">Titles</h2>
          {books.isLoading ? (
            <p className="text-sm text-ink/60">Loading titles…</p>
          ) : !books.data?.content.length ? (
            <EmptyState
              title="No titles found"
              hint={
                titleFilter || authorFilter || isbnFilter
                  ? 'Try different filters, or clear them.'
                  : 'Add a title to start the catalog.'
              }
            />
          ) : (
            <>
              <ul className="space-y-2">
                {books.data.content.map((book) => (
                  <li
                    key={book.id}
                    className={`flex items-stretch gap-2 rounded-xl border transition ${
                      selected?.id === book.id
                        ? 'border-brass bg-mist/60'
                        : 'border-forest/10 bg-white hover:border-forest/30'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(book)}
                      className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left"
                    >
                      {book.hasCoverImage ? (
                        <BookCoverImage
                          titleId={book.id}
                          alt={`Cover of ${book.title}`}
                          className="h-12 w-9 shrink-0 rounded border border-forest/10 object-cover"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <p className="font-medium">{book.title}</p>
                        <p className="text-sm text-ink/60">
                          {book.author} ·{' '}
                          <span
                            className={
                              book.availableCopies === 0 ? 'font-semibold text-danger' : undefined
                            }
                          >
                            {book.availableCopies}/{book.totalCopies} available
                          </span>
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={removeTitle.isPending}
                      onClick={(e) => {
                        e.stopPropagation()
                        requestDeleteTitle(book)
                      }}
                      className="shrink-0 self-center px-3 py-2 text-sm font-semibold text-danger hover:underline disabled:opacity-40"
                      title={
                        book.totalCopies > 0
                          ? 'Delete all copies first'
                          : 'Delete this title'
                      }
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center justify-between text-sm">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  className="rounded-lg border border-forest/20 px-3 py-1.5 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-ink/60">
                  Page {page + 1} of {totalPages}
                  {books.data.totalElements != null
                    ? ` · ${books.data.totalElements} titles`
                    : null}
                </span>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-forest/20 px-3 py-1.5 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>

        <div>
          <h2 className="mb-3 font-display text-xl">
            {selected ? `Copies — ${selected.title}` : 'Select a title'}
          </h2>
          {!selected ? (
            <EmptyState title="Choose a title to manage copies" hint="Select a title on the left." />
          ) : copies.isLoading ? (
            <p className="text-sm text-ink/60">Loading copies…</p>
          ) : (
            <>
              <div className="mb-4 space-y-2 rounded-xl border border-forest/15 bg-paper/60 p-3">
                {!shelves.data?.length ? (
                  <p className="text-sm text-ink/70">
                    No shelves yet.{' '}
                    <Link to="/librarian/shelves" className="font-semibold text-forest underline">
                      Create a shelf
                    </Link>{' '}
                    before adding copies.
                  </p>
                ) : (
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="min-w-[14rem] flex-1 text-xs font-semibold text-ink/70">
                      Shelf (required)
                      <select
                        value={selectedShelfId}
                        onChange={(e) => setSelectedShelfId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-forest/20 bg-paper px-3 py-2 text-sm font-normal text-ink"
                      >
                        <option value="">Select shelf…</option>
                        {shelves.data.map((shelf) => (
                          <option key={shelf.id} value={shelf.id}>
                            {shelfOptionLabel(shelf)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="w-24 text-xs font-semibold text-ink/70">
                      Qty
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={copyQuantity}
                        onChange={(e) => setCopyQuantity(Number(e.target.value))}
                        className="mt-1 w-full rounded-lg border border-forest/20 bg-paper px-3 py-2 text-sm font-normal text-ink"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={submitAddCopies}
                      disabled={addCopy.isPending || !selectedShelfId}
                      className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50"
                    >
                      {addCopy.isPending
                        ? 'Adding…'
                        : copyQuantity > 1
                          ? `Add ${Math.min(20, Math.max(1, copyQuantity))} copies`
                          : 'Add copy'}
                    </button>
                  </div>
                )}
              </div>
              {!copies.data?.length ? (
                <EmptyState title="No physical copies" hint="Add a copy to generate a QR label with shelf code." />
              ) : (
                <ul className="space-y-3">
                  {copies.data.map((copy) => (
                    <CopyRow
                      key={copy.id}
                      copy={copy}
                      titleName={selected.title}
                      deleting={removeCopy.isPending}
                      onDelete={() => {
                        if (copy.status === 'BORROWED') {
                          toast.push(
                            'Cannot delete a borrowed copy. Return it first, then delete.',
                            'error',
                          )
                          return
                        }
                        if (
                          window.confirm(
                            `Delete copy ${copy.copyCode}? This permanently removes it and cannot be undone.`,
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
  titleName,
  onDelete,
  deleting,
}: {
  copy: BookCopy
  titleName: string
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
  const shelfLabel = copy.shelfCode || 'Unassigned'
  const downloadName = `qr-${copy.copyCode || copy.id}-${shelfLabel}.png`

  const downloadQr = async (e: MouseEvent) => {
    if (!token) return
    e.preventDefault()
    const res = await fetch(copyQrUrl(copy.id), {
      headers: { Authorization: `Bearer ${token}` },
    })
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = downloadName
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <li className="panel p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-medium">{copy.copyCode}</p>
          <p className="mt-1 text-sm font-bold tracking-wide text-forest">
            Shelf: {shelfLabel}
          </p>
          <p className="text-xs text-ink/50">QR token: {copy.qrToken}</p>
        </div>
        <StatusBadge status={copy.status} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <img
          src={copyQrUrl(copy.id)}
          alt={`QR label for ${copy.copyCode} · ${titleName}`}
          className="h-32 w-32 rounded border border-forest/10 bg-mist object-contain"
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
            download={downloadName}
            className="inline-flex w-fit rounded-lg border border-forest/20 bg-mist/40 px-3 py-2 text-sm font-semibold text-forest hover:bg-mist"
            onClick={downloadQr}
          >
            Download QR label
          </a>
          <p className="text-xs text-ink/50">
            Includes title, shelf <span className="font-semibold text-ink/70">{shelfLabel}</span>
          </p>
          <button
            type="button"
            disabled={!canDelete || deleting}
            onClick={onDelete}
            className="text-left text-sm font-semibold text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
            title={canDelete ? 'Permanently delete this copy' : 'Return the book before deleting'}
          >
            Delete copy
          </button>
        </div>
      </div>
    </li>
  )
}
