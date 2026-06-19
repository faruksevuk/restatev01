"use server";

import { requireAdmin } from "@/lib/auth/guard";
import { translateText } from "@/lib/translate";

const OTHERS: Record<string, string[]> = {
  tr: ["en", "ar", "ru"],
  en: ["tr", "ar", "ru"],
  ar: ["tr", "en", "ru"],
  ru: ["tr", "en", "ar"],
};

/**
 * Translate a set of named fields from `source` into every other locale.
 * Returns { [locale]: { [field]: translatedText } }. Used by the listing form
 * (title/description/neighborhood) and the agent bio editor (bio).
 */
export async function translateFields(
  source: string,
  fields: Record<string, string>,
): Promise<Record<string, Record<string, string>>> {
  await requireAdmin();
  const targets = OTHERS[source] ?? [];
  const keys = Object.keys(fields);
  const out: Record<string, Record<string, string>> = {};
  await Promise.all(
    targets.map(async (t) => {
      const values = await Promise.all(keys.map((k) => translateText(fields[k], source, t)));
      out[t] = Object.fromEntries(keys.map((k, i) => [k, values[i]]));
    }),
  );
  return out;
}
