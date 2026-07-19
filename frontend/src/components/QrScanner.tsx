import { Html5Qrcode } from 'html5-qrcode'
import { useEffect, useId, useRef, useState } from 'react'

export function QrScanner({
  onScan,
}: {
  onScan: (value: string) => void
}) {
  const reactId = useId().replace(/:/g, '')
  const elementId = `slms-qr-reader-${reactId}`
  const [error, setError] = useState<string | null>(null)
  const [running, setRunning] = useState(false)
  const [starting, setStarting] = useState(false)

  const onScanRef = useRef(onScan)
  const lastValue = useRef<string>('')
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const startingRef = useRef(false)

  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current
      scannerRef.current = null
      if (scanner) {
        scanner
          .stop()
          .then(() => scanner.clear())
          .catch(() => undefined)
      }
    }
  }, [])

  async function stopCamera() {
    const scanner = scannerRef.current
    if (!scanner) {
      setRunning(false)
      return
    }
    try {
      await scanner.stop()
      await scanner.clear()
    } catch {
      // ignore stop errors
    } finally {
      scannerRef.current = null
      setRunning(false)
      startingRef.current = false
      setStarting(false)
    }
  }

  async function startCamera() {
    if (startingRef.current || scannerRef.current) return
    startingRef.current = true
    setStarting(true)
    setError(null)
    lastValue.current = ''

    try {
      const cameras = await Html5Qrcode.getCameras()
      if (!cameras.length) {
        setError('No camera found. Paste the QR token manually below.')
        return
      }

      const preferred =
        cameras.find((c) => /back|rear|environment/i.test(c.label)) ?? cameras[0]

      const scanner = new Html5Qrcode(elementId)
      scannerRef.current = scanner

      await scanner.start(
        preferred.id,
        { fps: 8, qrbox: { width: 240, height: 240 } },
        (decoded) => {
          if (decoded && decoded !== lastValue.current) {
            lastValue.current = decoded
            onScanRef.current(decoded)
          }
        },
        () => undefined,
      )

      setRunning(true)
    } catch (err) {
      scannerRef.current = null
      const message =
        err instanceof Error ? err.message : 'Camera unavailable'
      setError(`${message}. Paste the QR token manually below.`)
      setRunning(false)
    } finally {
      startingRef.current = false
      setStarting(false)
    }
  }

  function resetLastScan() {
    lastValue.current = ''
  }

  // expose reset via data attribute callback pattern — parent clears by remounting or we reset on stop
  useEffect(() => {
    if (!running) {
      lastValue.current = ''
    }
  }, [running])

  return (
    <div className="space-y-3">
      <div
        id={elementId}
        className="min-h-56 overflow-hidden rounded-xl border border-forest/20 bg-ink/5"
      />
      <div className="flex flex-wrap gap-2">
        {!running ? (
          <button
            type="button"
            disabled={starting}
            onClick={() => {
              void startCamera()
            }}
            className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50"
          >
            {starting ? 'Starting camera…' : 'Start camera'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              void stopCamera()
            }}
            className="rounded-lg border border-forest/25 px-4 py-2 text-sm font-semibold text-forest"
          >
            Stop camera
          </button>
        )}
        <button
          type="button"
          onClick={resetLastScan}
          className="rounded-lg border border-forest/15 px-3 py-2 text-xs font-semibold text-ink/70"
        >
          Allow rescan
        </button>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {!error && !running ? (
        <p className="text-xs text-ink/50">
          Optional: start the camera to scan a printed QR, or paste the token instead.
        </p>
      ) : null}
    </div>
  )
}
