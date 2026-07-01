export default function PropertyLoading() {
  return (
    <div className="min-h-dvh">
      <div className="border-b border-line px-6 py-4">
        <div className="mx-auto h-8 w-28 max-w-5xl animate-pulse rounded-lg bg-surface-2" />
      </div>
      <div className="mx-auto max-w-5xl animate-pulse px-6 py-8">
        <div className="aspect-[16/9] w-full rounded-2xl border border-line bg-surface-2" />
        <div className="mt-6 h-9 w-2/3 rounded-lg bg-surface-2" />
        <div className="mt-3 h-6 w-40 rounded-lg bg-surface-2" />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl border border-line bg-surface/60" />
          ))}
        </div>
      </div>
    </div>
  );
}
