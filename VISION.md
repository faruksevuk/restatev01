# VISION.md — Premium Real Estate Agent Website

> The **why / what / scope / how-we-work** document.
> Companion to `BUILD-PLAN.md` (the technical *how*). Read both. Where this doc and BUILD-PLAN
> conflict on a *decision*, this doc states intent and BUILD-PLAN states implementation — reconcile,
> don't guess.

---

## 1. North star

A **premium, multilingual personal website + listing showcase** for a real estate agent operating in
the **Turkey foreign-investment property market** — selling to Gulf-Arab, Russian, and international
buyers as well as Turkish ones.

Two things must be true at once:

1. **Properties feel tangible.** Immersive 3D tours you can walk through, a real aerial/bird's-eye view
   of the actual location, reliable floor plans, neighborhood context — not just a photo grid.
2. **The agent looks world-class, effortlessly.** The site reads like an international luxury agency,
   yet a **non-technical agent** can run all of it from a phone or tablet.

**Demo-first.** Version 1 is a **sales asset**: a demo Fari pitches to win the agent as a client. It
must *wow* in that pitch. Backend completeness is secondary to impact and polish; advanced operational
features can be shown as realistic mockups now and wired up after the sale.

**Differentiators:** immersive 3DGS tours · auto bird's-eye flyover from a pinned location · reliable
floor plans (a genuine market gap — many listings have none) · true four-language support incl. Arabic
RTL · premium animated UX · ad-free, fast, secure.

---

## 2. Product principles (the quality bar)

- **Effortless for the agent.** Assume non-technical. Mobile/tablet-first admin, guided flows, autosave,
  no jargon. If a task isn't obvious on a tablet without help, it isn't done.
- **Performant.** Fast on a mid-range phone. Heavy 3D loads on demand only, never blocking first paint.
- **Premium & intentional.** Smooth, restrained animation; refined, non-templated design. Nothing janky.
- **Honest media.** We **never** show AI-hallucinated property footage. Everything represents the *real*
  property — real photos, real scans, real map data. (This is why generative-AI walkthrough video is
  out of scope.)
- **Trustworthy & secure.** RLS, server-side secrets, validated/rate-limited forms. No ads, no
  third-party trackers.
- **International-first.** Four languages, Arabic RTL as a first-class case, locale/currency formatting,
  WhatsApp-first contact.
- **Build free, price later.** MVP runs on free/local tooling (local MinIO storage, free Neon dev
  branch, no card). Production providers and their cost are chosen and quoted at the *sell* stage.

---

## 3. Audiences & key journeys

**Buyer / renter (international + Turkish)**
Discover → filter (property type, sale/rent, price, location) → type-aware listing detail (gallery,
bird's-eye flyover, 3D tour, floor plan, neighborhood, financials) → request a viewing / message on
WhatsApp.

**Seller / owner**
Wants their own property listed → opens a **listing request** (intake form with their property details).
This is a lead-generation channel for the agent's *inventory*, not just sales.

**Agent (admin, non-technical)**
Manage listings (create/edit, four languages, photos, 3D-scan upload, location pin) · manage leads &
appointments (kanban + calendar) · maintain the personal page (branding, history, contact).

---

## 4. Feature map (what the product contains)

**Public site:** Home (brand + featured listings) · Listings index (filters) · Listing detail
(type-aware) · About / agent · Contact · Privacy.

**Listing detail modules:** photo gallery (each image tagged with room + size) · auto **bird's-eye
flyover** of the pinned location · immersive **3D tour** (3DGS) · **floor plan** · neighborhood map +
POIs + directions · **financials** (sale- or rent-aware) · **lead capture** (request viewing / WhatsApp).

**Listing types (type-aware):** apartment · villa / house · **land (arsa)** · commercial · whole
building · office. The detail page adapts: land shows plot area, zoning (imar), frontage, and leans on
the map — *no* interior tour or floor plan. A building shows exterior + unit info.

**Transaction types:** **sale / rent**, each with appropriate financial fields (sale: price + payment
plan; rent: monthly + deposit + term).

**Admin:** dashboard · listing CRUD + media manager + scan-upload flow + location pin · leads with three
intents (**viewing / consultation / listing-request**) on a kanban · viewings calendar · settings ·
personal-page management.

**Media technology:** 3DGS tours captured with a free mobile app (Scaniverse / Luma), rendered with a
branded Spark (three.js) viewer · flyover via MapLibre (optional photoreal Google 3D Tiles later) ·
floor plan derived from the *same scan* (CubiCasa / magicplan / Polycam) or uploaded.

**Cross-cutting:** i18n (TR/EN/AR-RTL/RU) · premium animations · SEO · security.

---

## 5. MVP scope — IN (the demo we pitch)

Real and polished:

- Full public site in **all four languages**, with **working Arabic RTL**.
- Listings index with real **filters**: property type, sale/rent, price, location.
- **Type-aware listing detail** with: real photo gallery, **auto flyover** (MapLibre tier), **at least
  one real 3DGS tour**, **floor-plan slot (mock/placeholder)**, neighborhood map, financials, and lead
  capture + WhatsApp.
- **1–2 seeded listings** (at least one with a genuine scan); include at least one **land** listing to
  demonstrate type-awareness.
- **Lead capture for all three intents** (viewing / consultation / listing-request) → stored, agent
  notified.
- Premium animations, security hardening, SEO basics, privacy page + lead consent (KVKK/GDPR).

---

## 6. MVP scope — OUT (mock, deferred, or dropped)

**Shown but not wired (clickable mock in the demo):** admin dashboard widgets · leads kanban · viewings
calendar · appointment scheduling.

**Mock now, real later:** floor plan — MVP shows a placeholder slot; the real scan-derived floor plan is
phase-2.

**Deferred to phase-2 (post-sale):** live admin CRUD · real lead pipeline + kanban · appointment /
reservation booking · analytics / traffic · editable floor-plan environment · Google Photoreal 3D Tiles ·
advanced financial projections · multi-listing viewing requests · auto-translation helper.

**Dropped:** AI generative property-walkthrough video (3DGS already does the real thing; generative video
can't faithfully show a specific property and would violate the honest-media principle).

---

## 7. How we'll work (collaboration protocol with Claude Code)

- **Source of truth:** `BUILD-PLAN.md` (technical) + this `VISION.md` (intent/scope). Read both before
  building. Keep `BUILD-PLAN.md` updated as decisions change, and commit that update.
- **Milestone-based, stop-for-review.** Work milestone by milestone (BUILD-PLAN §6, with the Neon + Auth
  + S3/MinIO + schema overrides). After **each** milestone: stop with a short summary + how to verify, and
  wait for Fari's OK before the next.
- **Local-first & free during the build.** Build against local MinIO (storage) and a free Neon dev branch.
  No paid or card-requiring services while building; cloud/paid decisions are deferred to the deploy
  milestone.
- **Surface, don't silently change.** If a pinned version/library misbehaves or a spec choice conflicts
  with reality, raise it and propose options — never silently swap architecture. Prior approval of one
  thing is not a blank check to expand scope.
- **Quality gates, enforced every relevant milestone:** Arabic RTL is first-class (verify `/ar` on each
  UI milestone, and Turkish glyphs render) · performance budget checked on a real mid-range phone ·
  security checklist (secrets server-only, RLS, validated/rate-limited forms) · honest-media rule.
- **Working with Fari:** he is decisive and iterative — expects **grounded pushback over hand-waving**,
  concise status, and forward momentum. Visual/design refinement comes **later**, in iterations (possibly
  via Claude Design), *after* the functional MVP works.

---

## 8. Tech stack (locked summary — detail in BUILD-PLAN.md)

> **Stack update (2026-07): combined onto Supabase.** Data and object storage are now both **Supabase** (Postgres via the porsager `postgres` driver + Supabase Storage, service-role). Admin auth stays the placeholder jose cookie. The 3D viewer is **PlayCanvas gsplat**, not Spark.

- **App:** Next.js 16 (App Router, `proxy.ts`), TypeScript, Tailwind v4, next-intl 4 (RTL-first),
  Motion + Lenis.
- **Data/Auth:** **Supabase Postgres** via the porsager `postgres` driver (`prepare:false`,
  `search_path 'mehmetvefa,public'`; runtime `DATABASE_URL` = Supabase pooler; migrations via
  `scripts/migrate.mjs`/`pg` over `DATABASE_URL_UNPOOLED`) + a **placeholder jose admin login**
  (httpOnly cookie, `ADMIN_*` env — must be hardened before public launch). RLS policies exist, but the
  runtime connection is privileged and bypasses them, so enforcement is app-code. _(Was Neon +
  Neon Auth + JWT-RLS.)_
- **Object storage:** **Supabase Storage** (native REST, authenticated with `SUPABASE_SERVICE_ROLE_KEY`;
  bucket `STORAGE_BUCKET`, default `mehmetvefa-media`). _(Was S3 API via AWS SDK v3 with MinIO/s3rver
  locally.)_
- **Maps:** **MapLibre GL** + **mapcn** (2D neighborhood map + flyover container; our own tiles, not
  CARTO). The 3D flyover orbit is bespoke.
- **3D tours:** **PlayCanvas gsplat** viewer (viewer-only for a pre-made splat), captured via
  Scaniverse / Luma. _(Was Spark on three.js.)_
- **Hosting/email:** Vercel + Resend — set up at the deploy milestone.

---

## 9. Target market & tone

- **Market:** Turkey foreign-investment property (Istanbul / Antalya), buyers from the Gulf, Russia, the
  wider international market, and Turkey.
- **Tone:** trust, prestige, calm-luxury, international.
- **Languages:** Turkish (default), English, Arabic (RTL), Russian. **WhatsApp-first** contact.

---

## 10. Open items to confirm

- **Demo content (by Milestone 4):** agent brand (name — *Mehmet Vefa?* — photo, bio, phone, WhatsApp,
  socials), target city/neighborhoods, the 1–2 listings to feature, and one real space Fari can scan.
- **Supabase plan (Free vs Pro):** determines the public storage choice at deploy.
- **Capture UX (confirm):** manual scan → export → upload for v1; KIRI Engine API (~$1/scan) as the
  phase-2 programmatic option.
- **Legal:** privacy page + lead consent, KVKK/GDPR basis — built into the MVP.

---

## 11. Definition of success (for the demo)

- The agent, seeing the demo on their **own phone**, thinks *"this looks like a premium international
  agency, and I want it."*
- Flawless on phone / tablet / desktop across all four languages, Arabic RTL included.
- At least one immersive **3DGS tour + auto flyover** that makes a real property feel tangible.
- Loads fast, looks expensive, carries no ads, and feels effortless to imagine running.
