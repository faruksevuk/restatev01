"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@emlak/ui/cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/** Animated done-state check. Pops in with a spring; static under reduced motion. */
function StepCheck({ done }: { done: boolean }) {
  const reduced = useReducedMotion();
  if (!done) {
    return (
      <span
        aria-hidden
        className="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-line bg-surface"
      />
    );
  }
  return (
    <motion.span
      aria-hidden
      className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-accent text-on-accent"
      initial={reduced ? false : { scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
    >
      <Check className="h-3.5 w-3.5" strokeWidth={3} />
    </motion.span>
  );
}

export function OnboardingChecklist({
  profileDone,
  listingDone,
  videoDone,
  publishDone,
}: {
  profileDone: boolean;
  listingDone: boolean;
  videoDone: boolean;
  publishDone: boolean;
}) {
  const steps = [
    {
      key: "profile",
      label: "Profilini tamamla",
      href: "/settings",
      done: profileDone,
    },
    {
      key: "listing",
      label: "İlan oluştur",
      href: "/properties/new",
      done: listingDone,
    },
    {
      key: "video",
      label: "Video çek",
      href: "/capture",
      done: videoDone,
    },
    {
      key: "publish",
      label: "Yayınla ve paylaş",
      href: "/properties",
      done: publishDone,
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <Card className="mb-8 gap-4 rounded-[22px] border-line shadow-card">
      <CardHeader>
        <CardTitle className="font-display text-lg text-ink">
          Hızlı başlangıç
        </CardTitle>
        <CardDescription>
          {doneCount}/{steps.length} adım tamamlandı — kalan adımları bitirip
          ilk 3B turlu ilanını yayına al.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-2 sm:grid-cols-2">
          {steps.map((step) => (
            <li key={step.key}>
              <Link
                href={step.href}
                className={cn(
                  "group flex items-center gap-3 rounded-xl border border-line px-4 py-3 transition-colors",
                  step.done
                    ? "bg-lime-50"
                    : "bg-surface hover:bg-surface-2/60",
                )}
              >
                <StepCheck done={step.done} />
                <span
                  className={cn(
                    "flex-1 text-sm font-medium",
                    step.done ? "text-muted" : "text-ink",
                  )}
                >
                  {step.label}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-faint transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
