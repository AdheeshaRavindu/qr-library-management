import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import { useEffect, useId, useRef, useState } from 'react'

const RESCAN_COOLDOWN_MS = 1500

const SCAN_CONFIG = {
  fps: 15,
  qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
    const edge = Math.floor(Math.min(viewfinderWidth, viewfinderHeight) * 0.75)
    const size = Math.max(120, Math.min(edge, 320))
    return { width: size, height: size }
  },
  disableFlip: false,
  aspectRatio: 1.333,
}

function pickFallbackCameraId(
  cameras: Array<{ id: string; label: string }>,
): string | null {
  if (!cameras.length) return null
  return (
    cameras.find((c) => /back|rear|environment/i.test(c.label))?.id ??
    cameras[0].id
  )
}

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
  const lastScanAt = useRef(0)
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

  function handleDecoded(decoded: string) {
    const value = decoded.trim()
    if (!value) return

    const now = Date.now()
    if (
      value === lastValue.current &&
      now - lastScanAt.current < RESCAN_COOLDOWN_MS
    ) {
      return
    }

    lastValue.current = value
    lastScanAt.current = now
    onScanRef.current(value)
  }

  async function tryStart(
    scanner: Html5Qrcode,
    cameraIdOrConfig: string | MediaTrackConstraints,
  ) {
    await scanner.start(
      cameraIdOrConfig,
      SCAN_CONFIG,
      (decoded) => handleDecoded(decoded),
      () => undefined,
    )
  }

  async function startCamera() {
    if (startingRef.current || scannerRef.current) return
    startingRef.current = true
    setStarting(true)
    setError(null)
    lastValue.current = ''
    lastScanAt.current = 0

    const scanner = new Html5Qrcode(elementId, {
      formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
      useBarCodeDetectorIfSupported: true,
      experimentalFeatures: { useBarCodeDetectorIfSupported: true },
      verbose: false,
    })
    scannerRef.current = scanner

    try {
      // Prefer rear/environment camera (phones). Falls back on desktop webcams.
      try {
        await tryStart(scanner, { facingMode: 'environment' })
        setRunning(true)
        return
      } catch {
        // Desktop / missing rear camera — fall back to enumerated devices.
      }

      const cameras = await Html5Qrcode.getCameras()
      const cameraId = pickFallbackCameraId(cameras)
      if (!cameraId) {
        scannerRef.current = null
        try {
          scanner.clear()
        } catch {
          // ignore
        }
        setError('No camera found. Paste the QR token manually below.')
        setRunning(false)
        return
      }

      await tryStart(scanner, cameraId)
      setRunning(true)
    } catch (err) {
      scannerRef.current = null
      try {
        scanner.clear()
      } catch {
        // ignore
      }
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
    lastScanAt.current = 0
  }

  useEffect(() => {
    if (!running) {
      lastValue.current = ''
      lastScanAt.current = 0
    }
  }, [running])

  return (
    <div className="space-y-3">
      <div
        id={elementId}
        className="min-h-64 overflow-hidden rounded-xl border border-forest/20 bg-ink/5"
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
      {!error && running ? (
        <p className="text-xs text-ink/50">
          Point at the book QR inside the frame. Hold steady until it beeps / looks up.
        </p>
      ) : null}
      {!error && !running ? (
        <p className="text-xs text-ink/50">
          Optional: start the camera to scan a printed QR, or paste the token instead.
        </p>
      ) : null}
    </div>
  )
}
