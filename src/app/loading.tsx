export default function Loading() {
  return (
    <div className="container-page pb-16 pt-8" aria-busy="true" aria-label="Loading page">
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-20 rounded bg-surface-muted" />
        <div className="h-7 w-64 max-w-full rounded bg-surface-muted" />
        <div className="h-3 w-full max-w-md rounded bg-surface-muted" />
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="surface-card animate-pulse space-y-3 p-4">
            <div className="h-4 w-1/2 rounded bg-surface-muted" />
            <div className="h-3 w-full rounded bg-surface-muted" />
            <div className="h-3 w-4/5 rounded bg-surface-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
