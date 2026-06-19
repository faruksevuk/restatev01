import "server-only";

// Free, keyless machine translation — no paid provider, works out of the box.
//   1. Google's public translate endpoint (good quality, no key).
//   2. MyMemory as a fallback.
// On total failure the original text is returned so the form never breaks.

export async function translateText(
  text: string,
  source: string,
  target: string,
): Promise<string> {
  const trimmed = (text ?? "").trim();
  if (!trimmed || source === target) return text ?? "";

  try {
    return await viaGoogle(trimmed, source, target);
  } catch {
    // fall through to the secondary provider
  }
  try {
    return await viaMyMemory(trimmed, source, target);
  } catch {
    return text ?? "";
  }
}

async function viaGoogle(text: string, source: string, target: string): Promise<string> {
  const url =
    `https://translate.googleapis.com/translate_a/single?client=gtx` +
    `&sl=${encodeURIComponent(source)}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`Google ${res.status}`);
  // Shape: [[[ "translated", "original", … ], …], …] — join all sentence segments.
  const json = (await res.json()) as unknown[];
  const segments = Array.isArray(json?.[0]) ? (json[0] as unknown[]) : [];
  const out = segments
    .map((s) => (Array.isArray(s) ? String(s[0] ?? "") : ""))
    .join("");
  if (!out.trim()) throw new Error("Google empty response");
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
