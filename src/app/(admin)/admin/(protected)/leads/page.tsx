import { getLeads } from "@/lib/admin";
import { LeadCard } from "@/components/admin/LeadCard";
import { NewLeadForm } from "@/components/admin/NewLeadForm";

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
        <NewLeadForm />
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
                <LeadCard key={l.id} lead={l} />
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
