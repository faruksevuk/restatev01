import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic, Fraunces } from "next/font/google";

// Body: Latin + latin-ext (Turkish ı İ ş Ş ğ Ğ ç ö ü) + Cyrillic (ru).
export const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

// Display: Fraunces — a soft, characterful old-style serif, used large and quiet.
// (Latin + latin-ext covers Turkish; ru headings fall back to a cyrillic serif.)
export const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

// Dedicated Arabic face — applied only on the `ar` locale.
export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-arabic",
  display: "swap",
});
