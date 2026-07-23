export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-forest/20 bg-white px-6 py-12 text-center shadow-sm shadow-ink/5">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-mist text-forest">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          aria-hidden
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"
          />
        </svg>
      </div>
      <p className="font-display text-lg font-semibold text-ink">{title}</p>
      {hint ? <p className="mx-auto mt-2 max-w-md text-sm text-ink/55">{hint}</p> : null}
    </div>
  )
}
