import { getAgentProfile } from "@/lib/listings";
import { MockBadge } from "@/components/admin/ui";

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-card px-4 py-3">
      <span className="text-xs text-muted">{label}</span>
      <span>{value || "—"}</span>
    </div>
  );
}

export default async function SettingsPage() {
  const agent = await getAgentProfile();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Settings</h1>
          <p className="mt-1 text-muted">Agent profile &amp; contact details.</p>
        </div>
        <MockBadge note="Editing wired in phase 2" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" value={agent?.name} />
        <Field label="Title" value={agent?.title} />
        <Field label="Phone" value={agent?.phone} />
        <Field label="WhatsApp" value={agent?.whatsapp} />
        <Field label="Email" value={agent?.email} />
      </div>
    </div>
  );
}
