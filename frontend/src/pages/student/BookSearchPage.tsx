import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { searchBooks } from '../../api/books'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'

export function BookSearchPage() {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [isbn, setIsbn] = useState('')
  const [page, setPage] = useState(0)

  const query = useQuery({
    queryKey: ['books', title, author, isbn, page],
    queryFn: () =>
      searchBooks({
        title: title || undefined,
        author: author || undefined,
        isbn: isbn || undefined,
        page,
        size: 10,
      }),
  })

  return (
    <div>
      <PageHeader title="Search books" subtitle="Filter by title, author, or ISBN." />

      <div className="mb-6 grid gap-3 sm:grid-cols-3 animate-fade-up">
        <input
          className="rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm outline-none focus:border-forest"
          placeholder="Title"
          value={title}
          onChange={(e) => {
            setPage(0)
            setTitle(e.target.value)
          }}
        />
        <input
          className="rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm outline-none focus:border-forest"
          placeholder="Author"
          value={author}
          onChange={(e) => {
            setPage(0)
            setAuthor(e.target.value)
          }}
        />
        <input
          className="rounded-lg border border-forest/20 bg-white px-3 py-2 text-sm outline-none focus:border-forest"
          placeholder="ISBN"
          value={isbn}
          onChange={(e) => {
            setPage(0)
            setIsbn(e.target.value)
          }}
        />
      </div>

      {query.isLoading ? (
        <p className="text-sm text-ink/60">Searching…</p>
      ) : !query.data?.content.length ? (
        <EmptyState title="No titles found" hint="Try a different search." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-mist/60 text-ink/70">
                <tr>
                  <th className="px-4 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Author</th>
                  <th className="px-4 py-3 font-medium">Available</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody>
                {query.data.content.map((book) => (
                  <tr key={book.id} className="border-t border-forest/10">
                    <td className="px-4 py-3 font-medium">{book.title}</td>
                    <td className="px-4 py-3">{book.author}</td>
                    <td className="px-4 py-3">
                      {book.availableCopies}/{book.totalCopies}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/student/books/${book.id}`}
                        className="font-semibold text-forest hover:underline"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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
              Page {page + 1} of {Math.max(1, query.data.totalPages)}
            </span>
            <button
              type="button"
              disabled={page + 1 >= query.data.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-forest/20 px-3 py-1.5 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}
