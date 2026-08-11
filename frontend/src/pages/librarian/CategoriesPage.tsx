import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createCategory, deleteCategory, listCategories } from '../../api/catalog'
import { getErrorMessage } from '../../api/client'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { useToast } from '../../components/Toast'

export function CategoriesPage() {
  const toast = useToast()
  const qc = useQueryClient()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  const query = useQuery({ queryKey: ['categories'], queryFn: listCategories })

  const create = useMutation({
    mutationFn: () => createCategory({ name, description: description || undefined }),
    onSuccess: () => {
      toast.push('Category created', 'success')
      setName('')
      setDescription('')
      qc.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  const remove = useMutation({
    mutationFn: (id: number) => deleteCategory(id),
    onSuccess: () => {
      toast.push('Category deleted', 'success')
      qc.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  return (
    <div>
      <PageHeader title="Categories" subtitle="Organize the catalog." />
      <form
        className="mb-6 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          create.mutate()
        }}
      >
        <input
          required
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          className="min-w-56 flex-1 rounded-lg border border-forest/20 px-3 py-2 text-sm"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button
          type="submit"
          disabled={create.isPending}
          className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50"
        >
          {create.isPending ? 'Adding…' : 'Add'}
        </button>
      </form>

      {query.isLoading ? (
        <p className="text-sm text-ink/60">Loading categories…</p>
      ) : query.isError ? (
        <EmptyState
          title="Couldn’t load categories"
          hint={getErrorMessage(query.error, 'Check that the API and database are running, then try again.')}
        />
      ) : !query.data?.length ? (
        <EmptyState
          title="No categories"
          hint="Add a category to organize titles. Titles can still be created without one."
        />
      ) : (
        <ul className="divide-y divide-forest/10 panel">
          {query.data.map((c) => (
            <li key={c.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-ink/60">{c.description || '—'}</p>
              </div>
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => {
                  if (window.confirm(`Delete category “${c.name}”? This cannot be undone.`)) {
                    remove.mutate(c.id)
                  }
                }}
                className="text-sm font-semibold text-danger hover:underline disabled:opacity-40"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
