import { getViewings, getAdminListings } from "@/lib/admin";
import { CalendarBoard } from "@/components/admin/CalendarBoard";

export default async function CalendarPage() {
  const [viewings, listings] = await Promise.all([
    getViewings(),
    getAdminListings(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl">Calendar</h1>
        <p className="mt-1 text-muted">
          Click any day to add, edit, or remove a viewing.
        </p>
      </div>
      <CalendarBoard
        viewings={viewings.map((v) => ({
          id: v.id,
          scheduled_at: v.scheduled_at,
          notes: v.notes,
        }))}
        listings={listings.map((l) => ({ id: l.id, title: l.title }))}
      />
    </div>
  );
}
