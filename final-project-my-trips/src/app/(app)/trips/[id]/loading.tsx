export default function TripDetailLoading() {
  return (
    <div className="mx-auto max-w-4xl space-y-6" aria-busy="true">
      <div className="flex items-center justify-between">
        <div className="h-6 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-10 w-44 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="h-[420px] animate-pulse rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}
