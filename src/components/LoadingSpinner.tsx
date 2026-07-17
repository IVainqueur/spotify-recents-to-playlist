export function TrackGridSkeleton() {
  return (
    <div className="mt-10">
      <div className="mb-6 flex items-center gap-3">
        <span className="animate-pulse-soft font-mono text-xs uppercase tracking-widest text-faint">
          Digging through the crates…
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse-soft rounded-xl border border-line bg-surface p-3"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="aspect-square rounded-lg bg-surface-2" />
            <div className="mt-3 h-3.5 w-4/5 rounded bg-surface-2" />
            <div className="mt-2 h-3 w-3/5 rounded bg-surface-2" />
          </div>
        ))}
      </div>
    </div>
  )
}

export default function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center gap-3 py-8">
      <div className="flex h-4 items-end gap-0.5" aria-hidden>
        {[0.6, 1, 0.4, 0.8].map((s, i) => (
          <span
            key={i}
            className="eq-bar w-0.5 bg-green"
            style={{ height: `${s}rem`, animationDelay: `${i * 0.12}s` }}
          />
        ))}
      </div>
      <span className="font-mono text-xs uppercase tracking-widest text-faint">
        Loading more
      </span>
    </div>
  )
}
