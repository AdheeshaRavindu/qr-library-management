import { Html5Qrcode } from 'html5-qrcode'
import { useEffect, useRef, useState } from 'react'

export function QrScanner({
  onScan,
  active = true,
}: {
  onScan: (value: string) => void
  active?: boolean
}) {
  const [error, setError] = useState<string | null>(null)
  const onScanRef = useRef(onScan)
  const lastValue = useRef<string>('')

  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  useEffect(() => {
    if (!active) return

    const scanner = new Html5Qrcode('slms-qr-reader')
    let stopped = false

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 8, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (decoded && decoded !== lastValue.current) {
            lastValue.current = decoded
            onScanRef.current(decoded)
          }
        },
        () => undefined,
      )
      .catch(() => {
        if (!stopped) setError('Camera unavailable. Paste the QR token manually below.')
      })

    return () => {
      stopped = true
      scanner
        .stop()
        .then(() => {
          scanner.clear()
        })
        .catch(() => undefined)
    }
  }, [active])

  return (
    <div className="space-y-3">
      <div
        id="slms-qr-reader"
        className="min-h-56 overflow-hidden rounded-xl border border-forest/20 bg-ink/5"
      />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
    </div>
  )
}
