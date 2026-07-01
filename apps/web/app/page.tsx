import { createServerSupabase } from "@emlak/db/server";

export const dynamic = "force-dynamic";

async function checkDb(): Promise<{ up: boolean; detail: string }> {
  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase.rpc("health");
    if (error) return { up: false, detail: error.message };
    return { up: data === "ok", detail: String(data) };
  } catch (err) {
    return { up: false, detail: err instanceof Error ? err.message : "unknown" };
  }
}

export default async function Home() {
  const db = await checkDb();

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-8 px-6 py-16">
      <div className="space-y-3">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">
          emlak-platform · M0
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Telefon videosundan gezilebilir 3B mülk turu.
        </h1>
        <p className="text-neutral-400">
          İskelet kuruldu. Altyapı canlı, veritabanı bağlı. Sıradaki adım:
          kimlik doğrulama ve şema (M1).
        </p>
      </div>

      <div className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-900/50 px-4 py-3">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${
            db.up ? "bg-emerald-400" : "bg-red-400"
          }`}
          aria-hidden
        />
        <span className="text-sm">
          Veritabanı:{" "}
          <span className={db.up ? "text-emerald-300" : "text-red-300"}>
            {db.up ? "bağlı" : "bağlantı yok"}
          </span>
        </span>
      </div>
    </main>
  );
}
