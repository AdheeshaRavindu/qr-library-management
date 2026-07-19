import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { scanCopy } from '../../api/books'
import { borrowBook } from '../../api/borrow'
import { listUsers } from '../../api/catalog'
import { getErrorMessage } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { QrScanner } from '../../components/QrScanner'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import type { BookCopy } from '../../types/api'

export function ScanBorrowPage() {
  const toast = useToast()
  const [manualToken, setManualToken] = useState('')
  const [copy, setCopy] = useState<BookCopy | null>(null)
  const [studentId, setStudentId] = useState('')

  const students = useQuery({
    queryKey: ['students'],
    queryFn: () => listUsers('STUDENT'),
  })

  const lookup = useMutation({
    mutationFn: (token: string) => scanCopy(token.trim()),
    onSuccess: (data) => {
      setCopy(data)
      toast.push(`Found ${data.copyCode}`, 'success')
    },
    onError: (err) => {
      setCopy(null)
      toast.push(getErrorMessage(err), 'error')
    },
  })

  const borrow = useMutation({
    mutationFn: () =>
      borrowBook({ copyId: copy!.id, userId: Number(studentId) }, crypto.randomUUID()),
    onSuccess: (record) => {
      toast.push(`Borrowed until ${new Date(record.dueDate).toLocaleDateString()}`, 'success')
      setCopy(null)
      setStudentId('')
      setManualToken('')
    },
    onError: (err) => toast.push(getErrorMessage(err), 'error'),
  })

  return (
    <div>
      <PageHeader title="Scan borrow" subtitle="Scan a copy QR, choose a student, then check out." />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <QrScanner onScan={(value) => lookup.mutate(value)} />
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (manualToken.trim()) lookup.mutate(manualToken)
            }}
          >
            <input
              className="flex-1 rounded-lg border border-forest/20 px-3 py-2 text-sm"
              placeholder="Or paste QR token (e.g. COPY-1)"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
            />
            <button type="submit" className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper">
              Lookup
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-forest/10 bg-white p-5">
          {!copy ? (
            <p className="text-sm text-ink/60">Scan a copy to begin checkout.</p>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="font-display text-2xl">{copy.title}</p>
                <p className="text-sm text-ink/60">
                  {copy.author} · {copy.copyCode}
                </p>
                <div className="mt-2">
                  <StatusBadge status={copy.status} />
                </div>
              </div>

              {copy.status !== 'AVAILABLE' ? (
                <p className="text-sm text-danger">This copy is not available to borrow.</p>
              ) : (
                <>
                  <label className="block text-sm">
                    <span className="mb-1 block text-ink/60">Student</span>
                    <select
                      className="w-full rounded-lg border border-forest/20 px-3 py-2"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                    >
                      <option value="">Select student…</option>
                      {students.data?.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} ({s.email})
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    disabled={!studentId || borrow.isPending}
                    onClick={() => borrow.mutate()}
                    className="rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-paper disabled:opacity-40"
                  >
                    Confirm borrow
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
