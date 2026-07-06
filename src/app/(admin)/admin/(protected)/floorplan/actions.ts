"use server";

import { revalidatePath } from "next/cache";
import { sql } from "@/lib/neon/db";
import { requireAdmin } from "@/lib/auth/guard";
import { uploadObject, publicUrl } from "@/lib/s3/client";
import { renderFloorPlanSVG } from "@/lib/floorplan/svg";
import type { FloorPlan } from "@/lib/floorplan/model";
import { renderStudioSVG } from "@/lib/floorplan/studioSvg";
import type { StudioPlan } from "@/lib/floorplan/studio";

export async function saveFloorplan(listingId: string, plan: FloorPlan) {
  await requireAdmin();
  if (!listingId) return { ok: false as const, error: "no_listing" };

  const svg = renderFloorPlanSVG(plan);
  const key = `floorplans/${listingId}-${crypto.randomUUID()}.svg`;
  await uploadObject(key, Buffer.from(svg, "utf8"), "image/svg+xml");
  const url = publicUrl(key);

  await sql`
    update listings
    set floorplan_url = ${url}, floorplan_data = ${JSON.stringify(plan)}::jsonb, updated_at = now()
    where id = ${listingId}`;
  revalidatePath("/", "layout");
  return { ok: true as const, url };
}

// Object-based studio plan → schematic SVG → storage → listing.floorplan_url.
export async function saveStudioPlan(listingId: string, plan: StudioPlan) {
  await requireAdmin();
  if (!listingId) return { ok: false as const, error: "no_listing" };
  if (!plan?.objs?.length) return { ok: false as const, error: "empty" };

  const svg = renderStudioSVG(plan);
  const key = `floorplans/${listingId}-${crypto.randomUUID()}.svg`;
  await uploadObject(key, Buffer.from(svg, "utf8"), "image/svg+xml");
  const url = publicUrl(key);

  await sql`
    update listings
    set floorplan_url = ${url}, floorplan_data = ${JSON.stringify(plan)}::jsonb, updated_at = now()
    where id = ${listingId}`;
  revalidatePath("/", "layout");
  return { ok: true as const, url };
}
