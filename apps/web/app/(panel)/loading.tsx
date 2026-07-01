export default function PanelLoading() {
  return (
    <div className="animate-pulse">
      <div className="mb-8 h-8 w-40 rounded-lg bg-surface-2" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-2xl border border-line bg-surface/60" />
        ))}
      </div>
      <div className="mt-8 h-56 rounded-2xl border border-line bg-surface/40" />
    </div>
  );
}
