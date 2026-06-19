import { z } from "zod";

export const LEAD_INTENTS = [
  "viewing",
  "consultation",
  "listing_request",
] as const;

export const leadSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.union([z.string().trim().email(), z.literal("")]).optional(),
    phone: z.string().trim().max(40).optional(),
    message: z.string().trim().max(2000).optional(),
    intent: z.enum(LEAD_INTENTS),
    listingId: z.union([z.string().uuid(), z.literal("")]).optional(),
    locale: z.string().max(8).optional(),
    preferredDate: z.string().max(20).optional(),
    consent: z.literal("on"),
  })
  .refine((d) => Boolean(d.email) || Boolean(d.phone), {
    path: ["email"],
    message: "need_contact",
  });

export type LeadInput = z.infer<typeof leadSchema>;
