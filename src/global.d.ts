import { routing } from "@/i18n/routing";
import messages from "../messages/tr.json";

// Typed locales + message keys for next-intl (catches missing/renamed keys at build).
declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
