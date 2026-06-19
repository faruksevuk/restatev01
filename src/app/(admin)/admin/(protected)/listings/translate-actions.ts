"use server";

import { requireAdmin } from "@/lib/auth/guard";
import { translateText } from "@/lib/translate";

const OTHERS: Record<string, string[]> = {
  tr: ["en", "ar", "ru"],
  en: ["tr", "ar", "ru"],
  ar: ["tr", "en", "ru"],
  ru: ["tr", "en", "ar"],
};

export type TranslatedContent = Record<
  string,
  { title: string; description: string; neighborhood: string }
>;

export async function translateListingContent(input: {
  source: string;
  title: string;
  description: string;
  neighborhood: string;
}): Promise<TranslatedContent> {
  await requireAdmin();
  const targets = OTHERS[input.source] ?? [];
  const out: TranslatedContent = {};
  await Promise.all(
    targets.map(async (t) => {
      const [title, description, neighborhood] = await Promise.all([
        translateText(input.title, input.source, t),
        translateText(input.description, input.source, t),
        translateText(input.neighborhood, input.source, t),
      ]);
      out[t] = { title, description, neighborhood };
    }),
  );
  return out;
}
