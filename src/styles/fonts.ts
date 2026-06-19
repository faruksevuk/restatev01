import {
  IBM_Plex_Sans,
  IBM_Plex_Sans_Arabic,
  Cormorant_Garamond,
} from "next/font/google";

// Body: Latin + latin-ext (Turkish ı İ ş Ş ğ Ğ ç ö ü) + Cyrillic (ru). tr/en/ru.
export const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

// Display serif for headings (calm-luxury). Latin/Cyrillic; Arabic falls back to the Arabic face.
export const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

// Dedicated Arabic face — applied only on the `ar` locale (preloads only on /ar).
export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});
