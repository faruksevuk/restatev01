import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";

// Latin + latin-ext (carries Turkish ı İ ş Ş ğ Ğ ç ö ü) + Cyrillic (ru). One face for tr/en/ru.
export const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

// Dedicated Arabic face — its CSS variable is only applied on the `ar` locale,
// so next/font preloads it solely on /ar routes.
export const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});
