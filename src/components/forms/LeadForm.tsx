"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { submitLead, type LeadFormState } from "@/app/actions/submit-lead";

type Intent = "viewing" | "consultation" | "listing_request";

export function LeadForm({
  intent,
  listingId,
  selectableIntent = false,
}: {
  intent: Intent;
  listingId?: string;
  selectableIntent?: boolean;
}) {
  const t = useTranslations("form");
  const locale = useLocale();
  const [state, action, pending] = useActionState<LeadFormState, FormData>(
    submitLead,
    {},
  );

  if (state.ok) {
    return (
      <div className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-sm text-accent">
        {t("success")}
      </div>
    );
  }

  const field =
    "w-full rounded-md border border-border bg-card px-3 py-2.5 text-sm transition-colors focus:border-accent focus:outline-none";

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="locale" value={locale} />
      {listingId ? <input type="hidden" name="listingId" value={listingId} /> : null}

      {selectableIntent ? (
        <select name="intent" defaultValue={intent} className={field} aria-label={t("intentLabel")}>
          <option value="viewing">{t("intent.viewing")}</option>
          <option value="consultation">{t("intent.consultation")}</option>
          <option value="listing_request">{t("intent.listing_request")}</option>
        </select>
      ) : (
        <input type="hidden" name="intent" value={intent} />
      )}

      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <input name="name" required placeholder={t("name")} className={field} />
      <div>
        <input name="email" type="email" placeholder={t("email")} className={field} />
        {state.fieldErrors?.email ? (
          <p className="mt-1 text-xs text-red-400">{t("needContact")}</p>
        ) : null}
      </div>
      <input name="phone" placeholder={t("phone")} className={field} />

      {intent === "viewing" && !selectableIntent ? (
        <input name="preferredDate" type="date" aria-label={t("preferredDate")} className={field} />
      ) : null}

      <textarea name="message" rows={3} placeholder={t("message")} className={field} />

      <label className="flex items-start gap-2 text-xs text-muted">
        <input type="checkbox" name="consent" className="mt-0.5" />
        <span>
          {t("consent")}{" "}
          <Link href="/privacy" className="text-accent underline">
            {t("privacyLink")}
          </Link>
        </span>
      </label>
      {state.fieldErrors?.consent ? (
        <p className="text-xs text-red-400">{t("consentRequired")}</p>
      ) : null}
      {state.error === "server" ? (
        <p className="text-sm text-red-400">{t("serverError")}</p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-accent px-4 py-2.5 font-medium text-background transition hover:opacity-90 disabled:opacity-50"
      >
        {pending ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
