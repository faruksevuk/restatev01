import { getAdminListings } from "@/lib/admin";
import { FloorplanTool } from "@/components/floorplan/FloorplanTool";

export default async function FloorplanPage() {
  const listings = await getAdminListings();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl">Kat planı oluşturucu</h1>
        <p className="mt-1 text-muted">
          Seçeneklerden otomatik plan üret, odaları hızlıca ayarla, ilana kaydet.
        </p>
      </div>
      <FloorplanTool
        listings={listings.map((l) => ({ id: l.id, title: l.title }))}
      />
    </div>
  );
}
