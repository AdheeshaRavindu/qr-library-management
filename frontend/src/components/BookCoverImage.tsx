import { useEffect, useState } from 'react'
import { STORAGE_KEY } from '../api/client'
import { bookCoverUrl } from '../api/books'

function authToken(): string | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as { token?: string }).token : undefined
  } catch {
    return undefined
  }
}

/** Cover image that retries with Bearer token when the plain img request fails (gateway JWT). */
export function BookCoverImage({
  titleId,
  alt,
  className,
}: {
  titleId: number
  alt: string
  className?: string
}) {
  const [src, setSrc] = useState(bookCoverUrl(titleId))

  useEffect(() => {
    setSrc(bookCoverUrl(titleId))
  }, [titleId])

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={(e) => {
        const img = e.currentTarget
        if (img.dataset.retried) return
        const token = authToken()
        if (!token) return
        img.dataset.retried = '1'
        fetch(bookCoverUrl(titleId), { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => {
            if (!r.ok) throw new Error('cover fetch failed')
            return r.blob()
          })
          .then((blob) => {
            setSrc(URL.createObjectURL(blob))
          })
          .catch(() => undefined)
      }}
    />
  )
}
