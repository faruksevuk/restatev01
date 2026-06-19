import "server-only";

// Translation with graceful degradation:
//   1. DeepL  — used when DEEPL_API_KEY is set (preferred, higher quality).
//   2. MyMemory — free, no key required, used as the demo default / fallback.
// If everything fails the original text is returned, so the form never breaks.

const DEEPL_KEY = process.env.DEEPL_API_KEY;
// Free plan: https://api-free.deepl.com ; Pro: https://api.deepl.com
const DEEPL_URL = process.env.DEEPL_API_URL ?? "https://api-free.deepl.com/v2/translate";

const DEEPL_LANG: Record<string, string> = { tr: "TR", en: "EN", ar: "AR", ru: "RU" };

export const TRANSLATION_PROVIDER = DEEPL_KEY ? "DeepL" : "MyMemory";

export async function translateText(
  text: string,
  source: string,
  target: string,
): Promise<string> {
  const trimmed = (text ?? "").trim();
  if (!trimmed || source === target) return text ?? "";

  if (DEEPL_KEY) {
    try {
      return await viaDeepl(trimmed, source, target);
    } catch {
      // fall through to the free provider
    }
  }
  try {
    return await viaMyMemory(trimmed, source, target);
  } catch {
    return text ?? "";
  }
}

async function viaDeepl(text: string, source: string, target: string): Promise<string> {
  const body = new URLSearchParams();
  body.append("text", text);
  body.set("source_lang", DEEPL_LANG[source] ?? source.toUpperCase());
  body.set("target_lang", DEEPL_LANG[target] ?? target.toUpperCase());

  const res = await fetch(DEEPL_URL, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${DEEPL_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  if (!res.ok) throw new Error(`DeepL ${res.status}`);
  const json = (await res.json()) as { translations?: { text: string }[] };
  const out = json?.translations?.[0]?.text;
  if (!out) throw new Error("DeepL empty response");
  return out;
}

async function viaMyMemory(text: string, source: string, target: string): Promise<string> {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
    text,
  )}&langpair=${encodeURIComponent(source)}|${encodeURIComponent(target)}`;
  const res = await fetch(url, { headers: { "User-Agent": "mehmetvefa-demo" } });
  if (!res.ok) throw new Error(`MyMemory ${res.status}`);
  const json = (await res.json()) as { responseData?: { translatedText?: string } };
  const out = json?.responseData?.translatedText;
  if (typeof out !== "string" || !out) throw new Error("MyMemory empty response");
  return out;
}
