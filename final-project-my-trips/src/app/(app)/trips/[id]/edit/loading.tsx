export default function EditTripLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6" aria-busy="true">
      <div className="h-8 w-52 animate-pulse rounded-md bg-slate-200" />
      <div className="h-[520px] animate-pulse rounded-xl border border-slate-200 bg-white" />
    </div>
  );
}
