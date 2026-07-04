"use client";

import { useActionState, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  APPOINTMENT_TYPES,
  availableSlots,
  type AppointmentType,
  type Interval,
} from "@/lib/scheduling";
import { bookAppointment, type BookingState } from "@/app/actions/book-appointment";

type Props = {
  busy: Interval[];
  dates: string[];
  listings: { id: string; title: string }[];
};

const field =
  "w-full rounded-lg border border-border bg-card px-4 py-3 text-sm focus:border-accent focus:outline-none";

export function BookingFlow({ busy, dates, listings }: Props) {
  const t = useTranslations("booking");
  const tf = useTranslations("form");
  const locale = useLocale();
  const [type, setType] = useState<AppointmentType | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  // Captured once on mount — slot availability doesn't need second-by-second freshness.
  const [nowMs] = useState(() => Date.now());
  const [state, formAction, pending] = useActionState<BookingState, FormData>(
    bookAppointment,
    {},
  );

  const durationMin = type ? APPOINTMENT_TYPES[type].durationMin : 0;
  const slots = useMemo(
    () => (date && type ? availableSlots(date, durationMin, busy, nowMs) : []),
    [date, type, durationMin, busy, nowMs],
  );

  const fmtDay = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString(locale, {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  const fmtLong = (iso: string) =>
    new Date(`${iso}T12:00:00`).toLocaleDateString(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

  if (state.ok) {
    return (
      <div className="rounded-2xl border border-accent/30 bg-accent/[0.04] p-8 text-center">
        <p className="font-display text-3xl text-accent">{t("successTitle")}</p>
        <p className="mt-3 text-muted">{t("successBody")}</p>
        {state.at && (
          <p className="mt-4 inline-block rounded-full border border-border bg-card px-4 py-2 text-sm">
            {fmtLong(state.at.date)} · {state.at.time}
          </p>
        )}
      </div>
    );
  }

  function pickType(v: AppointmentType) {
    setType(v);
    setTime(null);
  }
  function pickDate(v: string) {
    setDate(v);
    setTime(null);
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Step 1 — purpose */}
      <section>
        <h2 className="eyebrow mb-4">{t("step1")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["consultation", "viewing"] as AppointmentType[]).map((v) => {
            const active = type === v;
            return (
              <button
                key={v}
                type="button"
                onClick={() => pickType(v)}
                className={`rounded-2xl border p-5 text-start transition ${
                  active
                    ? "border-accent bg-accent/[0.05] ring-1 ring-accent"
                    : "border-border bg-card hover:border-accent/50"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl">{t(v)}</span>
                  <span className="text-sm text-accent">{t(`${v}Meta`)}</span>
                </div>
                <p className="mt-2 text-sm text-muted">{t(`${v}Desc`)}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-4 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm text-muted">
          {t("helper")}
        </p>
      </section>

      {/* Step 2 — date */}
      {type && (
        <section>
          <h2 className="eyebrow mb-4">{t("step2")}</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map((d) => {
              const active = date === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => pickDate(d)}
                  className={`shrink-0 rounded-xl border px-4 py-3 text-center text-sm transition ${
                    active
                      ? "border-accent bg-accent text-background"
                      : "border-border bg-card hover:border-accent/50"
                  }`}
                >
                  {fmtDay(d)}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Step 3 — time */}
      {type && date && (
        <section>
          <h2 className="eyebrow mb-2">{t("step3")}</h2>
          <p className="mb-4 text-xs text-muted">{t("tzNote")}</p>
          {slots.length === 0 ? (
            <p className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted">
              {t("noSlots")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {slots.map((s) => {
                const active = time === s;
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTime(s)}
                    className={`rounded-lg border px-4 py-2 text-sm transition ${
                      active
                        ? "border-accent bg-accent text-background"
                        : "border-border bg-card hover:border-accent/50"
                    }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Step 4 — details */}
      {type && date && time && (
        <section>
          <h2 className="eyebrow mb-4">{t("step4")}</h2>
          <form action={formAction} className="flex flex-col gap-4">
            <input type="hidden" name="type" value={type} />
            <input type="hidden" name="date" value={date} />
            <input type="hidden" name="time" value={time} />
            <input type="hidden" name="locale" value={locale} />
            {/* honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm">
                {t("name")}
                <input name="name" required className={field} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                {t("listing")}
                <select name="listingId" defaultValue="" className={field}>
                  <option value="">{t("listingNone")}</option>
                  {listings.map((l) => (
                    <option key={l.id} value={l.id}>{l.title}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                {t("email")}
                <input name="email" type="email" className={field} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                {t("phone")}
                <input name="phone" className={field} />
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-sm">
              {t("message")}
              <textarea name="message" rows={3} className={field} />
            </label>

            {state.fieldErrors?.email && (
              <p className="text-sm text-rose-600">{t("needContact")}</p>
            )}
            {state.error === "conflict" && (
              <p className="text-sm text-rose-600">{t("errConflict")}</p>
            )}
            {state.error === "server" && (
              <p className="text-sm text-rose-600">{t("errServer")}</p>
            )}

            <label className="flex items-start gap-2 text-xs text-muted">
              <input type="checkbox" name="consent" className="mt-0.5" />
              <span>
                {tf("consent")}{" "}
                <Link href="/privacy" className="text-accent underline">
                  {tf("privacyLink")}
                </Link>
              </span>
            </label>
            {state.fieldErrors?.consent && (
              <p className="text-xs text-rose-600">{tf("consentRequired")}</p>
            )}

            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={pending}
                className="rounded-full bg-accent px-7 py-3 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-50"
              >
                {pending ? t("submitting") : t("submit")}
              </button>
              <span className="text-sm text-muted">
                {fmtLong(date)} · {time}
              </span>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
