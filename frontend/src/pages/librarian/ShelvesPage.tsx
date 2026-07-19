import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createShelf, deleteShelf, listShelves } from '../../api/catalog'
import { getErrorMessage } from '../../api/client'
import { EmptyState } from '../../components/EmptyState'
import { PageHeader } from '../../components/PageHeader'
import { useToast } from '../../components/Toast'

export function ShelvesPage() {
  const toast = useToast()
  const qc = useQueryClient()
  const [form, setForm] = useState({
    code: '',
    floor: '1',
    section: '',
    capacity: '50',
    description: '',
  })

  const query = useQuery({ queryKey: ['shelves'], queryFn: listShelves })

  const create = useMutation({
    mutationFn: () =>
      createShelf({
        code: form.code,
        floor: Number(form.floor),
        section: form.section || undefined,
        capacity: form.capacity ? Number(form.capacity) : undefined,
        description: form.description || undefined,
      }),
    onSuccess: () => {
      toast.push('Shelf created', 'success')
      setForm({ code: '', floor: '1', section: '', capacity: '50', description: '' })
      qc.invalidateQueries({ queryKey: ['shelves'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  const remove = useMutation({
    mutationFn: (id: number) => deleteShelf(id),
    onSuccess: () => {
      toast.push('Shelf deleted', 'success')
      qc.invalidateQueries({ queryKey: ['shelves'] })
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  return (
    <div>
      <PageHeader title="Shelves" subtitle="Physical locations for copies." />
      <form
        className="mb-6 grid gap-2 sm:grid-cols-5"
        onSubmit={(e) => {
          e.preventDefault()
          create.mutate()
        }}
      >
        <input
          required
          placeholder="Code"
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={form.code}
          onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
        />
        <input
          required
          type="number"
          placeholder="Floor"
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={form.floor}
          onChange={(e) => setForm((f) => ({ ...f, floor: e.target.value }))}
        />
        <input
          placeholder="Section"
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={form.section}
          onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))}
        />
        <input
          type="number"
          placeholder="Capacity"
          className="rounded-lg border border-forest/20 px-3 py-2 text-sm"
          value={form.capacity}
          onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
        />
        <button type="submit" className="rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-paper">
          Add shelf
        </button>
      </form>

      {!query.data?.length ? (
        <EmptyState title="No shelves" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-forest/10 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist/60 text-ink/70">
              <tr>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Floor</th>
                <th className="px-4 py-3 font-medium">Section</th>
                <th className="px-4 py-3 font-medium">Capacity</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {query.data.map((s) => (
                <tr key={s.id} className="border-t border-forest/10">
                  <td className="px-4 py-3 font-medium">{s.code}</td>
                  <td className="px-4 py-3">{s.floor}</td>
                  <td className="px-4 py-3">{s.section || '—'}</td>
                  <td className="px-4 py-3">{s.capacity ?? '—'}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove.mutate(s.id)}
                      className="font-semibold text-danger"
                    >
                      Delete
                    </button>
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
