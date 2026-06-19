import { getLeads } from "@/lib/admin";
import { KanbanBoard } from "@/components/admin/KanbanBoard";
import { NewLeadForm } from "@/components/admin/NewLeadForm";

export default async function LeadsPage() {
  const leads = await getLeads();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Leads</h1>
          <p className="mt-1 text-muted">Drag cards between columns to update status.</p>
        </div>
        <NewLeadForm />
      </div>

      <KanbanBoard
        leads={leads.map((l) => ({
          id: l.id,
          name: l.name,
          message: l.message,
          status: l.status,
          intent: l.intent,
          locale: l.locale,
          done_at: l.done_at,
        }))}
      />
    </div>
  );
}
