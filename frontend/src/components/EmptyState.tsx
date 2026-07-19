export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-forest/25 bg-mist/50 px-6 py-12 text-center">
      <p className="font-display text-lg text-ink">{title}</p>
      {hint ? <p className="mt-2 text-sm text-ink/60">{hint}</p> : null}
    </div>
  )
}
