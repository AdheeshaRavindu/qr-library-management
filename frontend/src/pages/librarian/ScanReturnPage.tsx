import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { scanCopy } from '../../api/books'
import { returnBook } from '../../api/borrow'
import { getErrorMessage } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { QrScanner } from '../../components/QrScanner'
import { StatusBadge } from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import type { BookCopy } from '../../types/api'

export function ScanReturnPage() {
  const toast = useToast()
  const [manualToken, setManualToken] = useState('')
  const [copy, setCopy] = useState<BookCopy | null>(null)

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

  const doReturn = useMutation({
    mutationFn: () => returnBook(copy!.id),
    onSuccess: () => {
      toast.push('Book returned. Waiting reservation (if any) will be notified.', 'success')
      setCopy(null)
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
        title="Scan return"
        subtitle="Paste a copy QR token, or start the camera to scan."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <section className="rounded-xl border border-forest/10 bg-white p-4">
            <h2 className="font-display text-lg text-ink">1. Enter QR token</h2>
            <p className="mt-1 text-xs text-ink/55">
              Paste the copy token (e.g. COPY-E7073E4AB101) from the Books page.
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
          <h2 className="mb-3 font-display text-lg text-ink">Return</h2>
          {!copy ? (
            <p className="text-sm text-ink/60">Look up a borrowed copy to check it back in.</p>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="font-display text-2xl">{copy.title}</p>
                <p className="text-sm text-ink/60">
                  {copy.copyCode} · {copy.author}
                </p>
                <div className="mt-2">
                  <StatusBadge status={copy.status} />
                </div>
              </div>
              <button
                type="button"
                disabled={doReturn.isPending}
                onClick={() => doReturn.mutate()}
                className="rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-paper"
              >
                Confirm return
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
