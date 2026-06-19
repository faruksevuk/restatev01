import { getLeads } from "@/lib/admin";
import { MockBadge, intentLabel } from "@/components/admin/ui";

const COLUMNS = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "scheduled", label: "Scheduled" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
];

export default async function LeadsPage() {
  const leads = await getLeads();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Leads</h1>
          <p className="mt-1 text-muted">
            Pipeline across viewing, consultation and listing-request intents.
          </p>
        </div>
        <MockBadge note="Drag-and-drop wired in phase 2" />
      </div>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {COLUMNS.map((col) => {
          const items = leads.filter((l) => l.status === col.key);
          return (
            <div
              key={col.key}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card/40 p-3"
            >
              <div className="flex items-center justify-between px-1">
                <span className="text-sm font-medium">{col.label}</span>
                <span className="text-xs text-muted">{items.length}</span>
              </div>
              {items.map((l) => (
                <div
                  key={l.id}
                  className="rounded-xl border border-border bg-background p-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{l.name}</p>
                    <span className="text-xs uppercase text-muted">{l.locale}</span>
                  </div>
                  <p className="mt-1 text-xs text-accent">{intentLabel(l.intent)}</p>
                  <p className="mt-2 line-clamp-2 text-xs text-muted">{l.message}</p>
                </div>
              ))}
              {items.length === 0 && (
                <p className="px-1 py-4 text-center text-xs text-muted">—</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
