export default function TripsLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading trips">
      <div className="flex items-center justify-between">
        <div className="h-9 w-48 animate-pulse rounded-md bg-slate-200" />
        <div className="h-10 w-28 animate-pulse rounded-md bg-slate-200" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-20 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
          />
        ))}
      </div>

      <div className="h-16 animate-pulse rounded-xl border border-slate-200 bg-white" />

      <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-md bg-slate-100" />
        ))}
      </div>
    </div>
  );
}
