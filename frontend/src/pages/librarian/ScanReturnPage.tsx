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
    onSuccess: (data) => setCopy(data),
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

  return (
    <div>
      <PageHeader title="Scan return" subtitle="Scan a borrowed copy to check it back in." />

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
              placeholder="Or paste QR token"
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
            <p className="text-sm text-ink/60">Scan a copy to return.</p>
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
