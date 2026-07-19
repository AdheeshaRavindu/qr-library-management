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

  function runLookup(token: string) {
    const value = token.trim()
    if (!value) {
      toast.push('Enter a QR token like COPY-…', 'error')
      return
    }
    lookup.mutate(value)
  }

  return (
    <div>
      <PageHeader
        title="Scan borrow"
        subtitle="Paste a copy QR token from Books, or start the camera to scan."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <section className="rounded-xl border border-forest/10 bg-white p-4">
            <h2 className="font-display text-lg text-ink">1. Enter QR token</h2>
            <p className="mt-1 text-xs text-ink/55">
              On Books → Add copy, copy the QR text (e.g. COPY-E7073E4AB101) and paste it here.
            </p>
            <form
              className="mt-3 flex flex-col gap-2 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault()
                runLookup(manualToken)
              }}
            >
              <input
                className="flex-1 rounded-lg border border-forest/20 px-3 py-2.5 text-sm outline-none focus:border-forest"
                placeholder="COPY-…"
                value={manualToken}
                onChange={(e) => setManualToken(e.target.value)}
                autoFocus
              />
              <button
                type="submit"
                disabled={lookup.isPending}
                className="rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-paper disabled:opacity-50"
              >
                {lookup.isPending ? 'Looking up…' : 'Lookup'}
              </button>
            </form>
          </section>

          <section className="rounded-xl border border-forest/10 bg-white p-4">
            <h2 className="font-display text-lg text-ink">2. Or use camera</h2>
            <p className="mb-3 mt-1 text-xs text-ink/55">
              Click Start camera and allow permission when the browser asks.
            </p>
            <QrScanner
              onScan={(value) => {
                setManualToken(value)
                runLookup(value)
              }}
            />
          </section>
        </div>

        <div className="rounded-xl border border-forest/10 bg-white p-5">
          <h2 className="mb-3 font-display text-lg text-ink">Checkout</h2>
          {!copy ? (
            <p className="text-sm text-ink/60">
              Look up a copy to begin checkout. The page stays here even if the camera is unavailable.
            </p>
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
                  {!students.data?.length && !students.isLoading ? (
                    <p className="text-xs text-brass">
                      No students yet. Have another Google account sign in as a student first.
                    </p>
                  ) : null}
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
