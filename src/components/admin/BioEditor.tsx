"use client";

import { useState, useTransition } from "react";
import { translateFields } from "@/app/(admin)/admin/(protected)/listings/translate-actions";

const LOCALES: [string, string][] = [
  ["tr", "Türkçe"],
  ["en", "English"],
  ["ar", "العربية"],
  ["ru", "Русский"],
];
const LOCALE_NAME = Object.fromEntries(LOCALES) as Record<string, string>;
const RTL = new Set(["ar"]);
const field =
  "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none";

export function BioEditor({ initial }: { initial: Record<string, string> }) {
  const [primary, setPrimary] = useState("tr");
  const [showOthers, setShowOthers] = useState(false);
  const [translating, startTranslate] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const [content, setContent] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const [loc] of LOCALES) init[loc] = initial[loc] ?? "";
    return init;
  });

  const set = (loc: string, val: string) => setContent((c) => ({ ...c, [loc]: val }));
  const primaryEmpty = !content[primary].trim();

  function autoTranslate() {
    setErr(null);
    startTranslate(async () => {
      try {
        const res = await translateFields(primary, { bio: content[primary] });
        setContent((c) => {
          const next = { ...c };
          for (const loc of Object.keys(res)) next[loc] = res[loc].bio ?? next[loc];
          return next;
        });
        setShowOthers(true);
      } catch {
        setErr("Translation failed — please try again or fill the languages manually.");
      }
    });
  }

  const others = LOCALES.filter(([loc]) => loc !== primary);
  const renderArea = (loc: string) => (
    <textarea
      value={content[loc]}
      onChange={(e) => set(loc, e.target.value)}
      placeholder={`Bio — ${LOCALE_NAME[loc]}`}
      rows={3}
      dir={RTL.has(loc) ? "rtl" : "ltr"}
      className={field}
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium">Bio (shown on About)</p>
          <p className="text-xs text-muted">Write in one language, then auto-translate the rest.</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted">Writing in</label>
          <select
            value={primary}
            onChange={(e) => setPrimary(e.target.value)}
            className="rounded-md border border-border bg-background px-2 py-2 text-sm focus:border-accent focus:outline-none"
          >
            {LOCALES.map(([loc, name]) => (
              <option key={loc} value={loc}>{name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={autoTranslate}
            disabled={translating || primaryEmpty}
            className="rounded-lg border border-accent px-3 py-2 text-xs font-medium text-accent transition hover:bg-accent/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {translating ? "Translating…" : "Auto-translate ✨"}
          </button>
        </div>
      </div>
      {err && <p className="text-xs text-rose-600">{err}</p>}

      <fieldset className="rounded-xl border border-accent/40 bg-accent/[0.03] p-3">
        <legend className="px-2 text-sm text-accent">{LOCALE_NAME[primary]} · primary</legend>
        {renderArea(primary)}
      </fieldset>

      <div className="overflow-hidden rounded-xl border border-border">
        <button
          type="button"
          onClick={() => setShowOthers((s) => !s)}
          className="flex w-full items-center justify-between px-4 py-3 text-sm transition hover:bg-card"
        >
          <span>
            Other languages <span className="text-muted">({others.length})</span>
          </span>
          <span className="text-xs text-muted">{showOthers ? "Hide ▲" : "Show ▼"}</span>
        </button>
        {showOthers && (
          <div className="flex flex-col gap-3 border-t border-border p-3">
            {others.map(([loc, name]) => (
              <fieldset key={loc} className="rounded-lg border border-border p-3">
                <legend className="px-2 text-xs text-muted">{name}</legend>
                {renderArea(loc)}
              </fieldset>
            ))}
          </div>
        )}
      </div>

      {/* Hidden inputs so every locale submits with the settings form. */}
      {LOCALES.map(([loc]) => (
        <input key={loc} type="hidden" name={`bio_${loc}`} value={content[loc]} readOnly />
      ))}
    </div>
  );
}
