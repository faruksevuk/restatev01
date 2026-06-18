import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["tr", "en", "ar", "ru"],
  defaultLocale: "tr",
  // Every locale is prefixed (/tr, /en, /ar, /ru) for clean SEO + shareable URLs.
  localePrefix: "always",
});
