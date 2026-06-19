import { getViewings, getAdminListings } from "@/lib/admin";
import { NewViewingForm } from "@/components/admin/NewViewingForm";
import { ViewingRow } from "@/components/admin/ViewingRow";

export default async function CalendarPage() {
  const [viewings, listings] = await Promise.all([
    getViewings(),
    getAdminListings(),
  ]);
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthLabel = now.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = now.getDate();

  const byDay = new Map<number, { time: string; label: string }[]>();
  for (const v of viewings) {
    const d = new Date(v.scheduled_at);
    if (d.getFullYear() === year && d.getMonth() === month) {
      const arr = byDay.get(d.getDate()) ?? [];
      arr.push({
        time: d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }),
        label: (v.notes ?? "Viewing").replace(/^DEMO:\s*/, ""),
      });
      byDay.set(d.getDate(), arr);
    }
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Calendar</h1>
          <p className="mt-1 text-muted">{monthLabel} · viewings &amp; appointments.</p>
        </div>
        <NewViewingForm listings={listings.map((l) => ({ id: l.id, title: l.title }))} />
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-2xl border border-border bg-border">
        {weekdays.map((w) => (
          <div key={w} className="bg-card px-2 py-2 text-center text-xs text-muted">
            {w}
          </div>
        ))}
        {cells.map((d, i) => (
          <div key={i} className="min-h-24 bg-background p-2">
            {d && (
              <>
                <span
                  className={
                    d === today
                      ? "rounded bg-accent px-1.5 py-0.5 text-xs text-background"
                      : "text-xs text-muted"
                  }
                >
                  {d}
                </span>
                <div className="mt-1 flex flex-col gap-1">
                  {(byDay.get(d) ?? []).map((e, j) => (
                    <div
                      key={j}
                      className="rounded bg-accent/15 px-1.5 py-1 text-[11px] leading-tight text-accent"
                    >
                      <span className="font-medium">{e.time}</span> {e.label}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-xl">All viewings</h2>
        <div className="mt-3 rounded-2xl border border-border px-4">
          {viewings.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No viewings yet.</p>
          ) : (
            viewings.map((v) => (
              <ViewingRow
                key={v.id}
                viewing={{ id: v.id, scheduled_at: v.scheduled_at, notes: v.notes }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
