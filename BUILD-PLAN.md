# Build Plan — Premium Real Estate Agent Website

> Concrete, decision-resolved, version-pinned implementation blueprint derived from `plan.md`.
> **Status: APPROVED — building Milestones 1→3 this pass (stop-and-review after each).**
> All versions and prices verified against live sources in **June 2026** (not training memory).
> Target project root: `D:\repos\mehmetvefa`

> ### ⚠️ STACK OVERRIDE (data/auth/storage) — supersedes any Supabase mention below
> The database/auth/storage layer was changed from Supabase to:
> - **Database:** **Neon** (serverless Postgres, `eu-central-1`, already provisioned — pooled + unpooled connection strings in hand).
> - **Auth:** **Neon Auth** — `@neondatabase/auth` (Better-Auth-based, **beta**), email-OTP magic-link for the single admin.
> - **Authz:** **Neon RLS** (formerly "Neon Authorize") — Postgres RLS driven by Neon Auth JWTs via the `pg_session_jwt` extension; policy helpers `auth.user_id()` (text) / `auth.uid()` (uuid). Optionally exposed through the **Neon Data API** (PostgREST-compatible).
> - **Storage:** **Cloudflare R2** (S3-compatible) for images, processed 3DGS splats, and raw uploads. Neon stores only **URLs/keys + metadata rows** (protected by RLS); **R2** protects the blobs (private bucket + presigned URLs; public read via a custom domain).
>
> Everything else in this plan stays as written (Next.js 16 + `proxy.ts`, next-intl 4 RTL-first, Tailwind v4, Motion/Lenis, MapLibre flyover, Spark splat viewer, the pinned versions, security checklist, SEO, demo-vs-phase-2).

---

## 0. TL;DR — what this plan changes vs `plan.md`

`plan.md` is sound, but live fact-checking forced material corrections. Read these first; they change scope, cost, or architecture.

| # | What `plan.md` assumed | Reality (verified June 2026) | Impact |
|---|---|---|---|
| 1 | **Luma API** generates splats from raw video (phase-2 admin upload) | **No public Luma video→3DGS API exists anymore.** Genie sunset Jan 1 2026; Luma's API is now image/video only. | The "raw video → Luma → splat" upgrade is **dead**. Capture stays a manual free step (Scaniverse/Luma consumer app); the paid programmatic alternative is **KIRI Engine API (~$1/scan)**. |
| 2 | Middleware lives in `middleware.ts` | **Next.js 16 renamed the middleware convention to `proxy.ts`** (exported fn `proxy`); `middleware.ts` is deprecated. | One file name change, but **critical**: i18n + **Neon Auth** session + CSP all share this one file. |
| 3 | View Transitions API for cross-page morphs | **Cross-document transitions are NOT broadly supported** — Firefox is partial/off (~82% global). | Route morphs become **progressive enhancement**, not a guarantee. Same-document (in-app) transitions are fine. |
| 4 | 3DGS compression = "SOGS" | Current shipping format is **SOG** (successor to SOGS). iOS Safari **silently crashes** decoding SPZ/SOG (Spark issue #262). | Serve **PLY-family (`.ksplat`) to iOS**, SOG only to Android/desktop. Renderer = **Spark 2.1.0** (three.js-native, MIT). |
| 5 | ~~Supabase project-cap blocker~~ → **superseded by stack override** | Stack moved to **Neon + R2**. No Supabase project cap. Neon is already provisioned and serverless; **R2 has zero egress fees**. | The DB no longer gates anything. New small risk: **`@neondatabase/auth` is beta** — pin exact, isolate behind one lib. |
| 6 | Vercel free hosting | **Vercel Hobby is non-commercial only.** A paying agent's live site legally needs **Pro ($20/mo)**. | Production floor ≈ **$20/mo**, independent of traffic. Demo/dev can stay free. |

**Net cost truth:** the *demo* runs at **$0/month** (Neon Free + R2 free tier + Vercel Hobby + free maps + Resend Free + Turnstile). The *live commercial site* floor is **~$20/mo** (Vercel Pro). The only things that can blow that up — Google Photorealistic 3D Tiles ($6/1k calls), Veo video ($0.40/sec) — are **optional and feature-flagged OFF by default**.

---

## 1. Resolved tech stack (pinned versions)

Pin exact versions (no `^`) in `package.json`; commit `pnpm-lock.yaml`.

| Package | Version | Notes |
|---|---|---|
| `next` | **16.2.9** | App Router, Turbopack default, React Compiler stable (off by default). Middleware → `proxy.ts`. Min Node ≥20.9. |
| `react` / `react-dom` | **19.2.7** | Pin together. |
| `typescript` | **scaffold's latest 5.x** | **Defer TS 6.0.3** (largest breaking release since 2.0). Bump only after green `tsc --noEmit`. |
| `tailwindcss` + `@tailwindcss/postcss` | **4.3.1** | CSS-first (no `tailwind.config.js`). 4.3.1 ships the Turbopack PostCSS fix (earlier v4 broke on Windows). |
| `next-intl` | **4.13.0** | App Router locale routing, `getLocaleDirection`, typed messages. |
| `@neondatabase/serverless` | **1.1.0** | Neon driver. **Pooled** string at runtime (Server Components/Actions/Route Handlers); **UNPOOLED** for migrations/DDL. `pg`-compatible API. |
| `@neondatabase/auth` (+ `@neondatabase/auth-ui`) | **0.4.2-beta** | Neon Auth (Better-Auth based). email-OTP magic-link. **Beta — pin EXACT, isolate behind `src/lib/auth/*`.** Env: `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`. |
| `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` | **3.1072.0** | Cloudflare R2 (S3-compatible). Same version for both. Force **Node.js runtime** on R2 routes; region `"auto"`. |
| `zod` | **4.4.3** | All form + env validation. |
| `motion` | **12.40.0** | framer-motion successor; import `motion/react`, use `LazyMotion` + `m`. |
| `lenis` | **1.3.23** | Smooth scroll; gate behind `prefers-reduced-motion`. |
| `three` | **0.184.0** | Satisfies Spark peer `>=0.180`. Pin exactly; bump only with a Spark smoke test. |
| `@sparkjsdev/spark` | **2.1.0** | 3DGS renderer (World Labs, MIT, WebGL2, mobile splat-paging). |
| `maplibre-gl` | **5.24.0** | Flyover + 2D maps. BSD-3, no token, zero tile fees. **Not** the 6.0.0 pre-release. |
| `pmtiles` | **4.4.1** | Serve self-hosted DEM/basemap as a single range-request archive (production; store on R2). |
| `resend` | **6.12.4** | Lead notification email. Requires Node ≥20. |
| `@marsidev/react-turnstile` | **1.5.3** | Cloudflare Turnstile widget (App Router/React 19). |
| `@upstash/ratelimit` | **2.0.8** | Sliding-window form rate limit. |
| `@upstash/redis` | **1.38.0** | HTTP Redis client (serverless-safe). |
| Fonts | next/font (build-time) | **IBM Plex Sans** (`latin`,`latin-ext`,`cyrillic`) for tr/en/ru; **IBM Plex Sans Arabic** (`arabic`) loaded **only on `ar`**. |
| *Migrations (choose at M3)* | raw SQL + runner *(default)* | Default = hand-written `migrations/*.sql` over the **unpooled** string (RLS policies stay first-class SQL). Alternatives: `drizzle-kit@0.31.10` / `node-pg-migrate@8.0.4` — both also need the unpooled string. |

**Package manager:** pnpm. **Hosting:** Vercel (Pro for production). **DB/Auth/Storage:** **Neon** (serverless Postgres, `eu-central-1`, provisioned) + **Neon Auth** + **Cloudflare R2**.

---

## 2. Cost model

### Local development = **$0**
Local Next.js dev (`pnpm dev`) connects to **cloud Neon** (already provisioned — no local DB, no Docker) and **Cloudflare R2** (dev bucket / `r2.dev` URL). Forms use Turnstile **test keys**, rate-limiting is no-op'd locally, Resend logs instead of sends. Secrets live in `.env.local` (gitignored, server-only). **Still needed before M3:** the **R2 credentials** (account id, access keys, bucket, public base URL).

### Demo configuration (pushed to a public URL) = **$0/month**
Vercel Hobby · **Neon Free** · **Cloudflare R2 free tier (zero egress)** · MapLibre + free OSM tiles · one self-hosted splat (free capture) · MapLibre live flyover (no Google) · Resend Free · Turnstile Free.

### Production (live agent site, ~5k visitors/mo, 10 listings, 3 splats)
| Service | Cost | Why |
|---|---|---|
| Vercel **Pro** | **$20/mo** | Mandatory — Hobby is non-commercial & auto-pauses. |
| Neon | **$0** (Free) | Serverless Postgres; Free tier covers a single-agent site. Watch storage/compute-hours; paid only if exceeded. |
| Cloudflare R2 | **$0** | Free tier (10 GB-mo storage + op allowances) and **no egress fees** — ideal for image/splat hosting. Custom domain for prod (r2.dev is dev-only/rate-limited). |
| MapLibre + tiles | $0 | Self-host OpenFreeMap + Mapterhorn DEM for reliability (store DEM PMTiles on R2). |
| 3DGS splats | $0 | Self-hosted static assets on R2. |
| Resend | $0 | 100/day, 3k/mo free; one agent never hits it. |
| Turnstile | $0 | Unlimited (soft 1M siteverify/mo). |
| **Realistic total** | **~$20/mo** | Driven by Vercel Pro, not usage. |

### Metered landmines — keep flagged OFF
- **Google Photorealistic 3D Tiles**: $6/1k root requests, only **1,000 free/mo**, billing account required. Optional per-listing "cinematic mode" only, hard-capped. (Old $200 credit ended Mar 1 2025.)
- **Veo 3.1 image-to-video**: $0.40/sec ($3.20 per 8s clip), no free tier. One-time pre-render only, never on a request path.

---

## 3. Project structure

```
D:\repos\mehmetvefa\
├─ BUILD-PLAN.md                 ← this file
├─ COSTS.md                      ← the §2 table, in-repo for the owner (optional)
├─ package.json                  ← exact pinned versions
├─ pnpm-lock.yaml
├─ next.config.ts                ← createNextIntlPlugin + R2 public image host + (later) reactCompiler
├─ postcss.config.mjs            ← { '@tailwindcss/postcss': {} }  (only Tailwind v4 config)
├─ eslint.config.mjs             ← flat config, eslint-config-next
├─ .prettierrc                   ← prettier-plugin-tailwindcss
├─ tsconfig.json                 ← strict, paths @/* → src/*
├─ .env.local                    ← gitignored; DATABASE_URL, DATABASE_URL_UNPOOLED, NEON_AUTH_*, R2_*
├─ messages/
│  ├─ tr.json  en.json  ar.json  ru.json   ← UI strings ONLY (no listing content)
├─ public/
│  └─ flyover/*.mp4              ← optional pre-rendered hero clip fallback
├─ migrations/
│  ├─ 0001_init_schema.sql       ← 6 tables + enums
│  ├─ 0002_rls_policies.sql      ← Neon RLS (pg_session_jwt: auth.user_id()/auth.uid()) + is_admin()
│  └─ 0003_seed_demo.sql         ← seed listings ×4 locales + mock leads/viewings
├─ scripts/
│  └─ migrate.ts                 ← tiny runner: applies migrations/*.sql over the UNPOOLED string
└─ src/
   ├─ proxy.ts                   ← Next 16 proxy (was middleware.ts): COMPOSES next-intl + Neon Auth session + CSP nonce
   ├─ i18n/
   │  ├─ routing.ts              ← defineRouting(locales tr/en/ar/ru, default tr)
   │  ├─ request.ts              ← getRequestConfig + hasLocale guard + message loading
   │  └─ navigation.ts           ← createNavigation() locale-aware Link/router/usePathname
   ├─ styles/fonts.ts            ← IBM Plex Sans + Plex Sans Arabic (next/font)
   ├─ global.d.ts                ← next-intl AppConfig: typed Locale + Messages
   ├─ lib/
   │  ├─ env.ts                  ← zod-validated env (public vs server-only split)
   │  ├─ neon/db.ts              ← @neondatabase/serverless client (pooled); import 'server-only'
   │  ├─ auth/{server,client}.ts ← Neon Auth: createNeonAuth() server + createAuthClient() ; admin allowlist before-hook
   │  ├─ r2/{client,upload}.ts   ← S3Client for R2 + presigned PUT/GET + public-URL builder; import 'server-only'
   │  ├─ validation/lead-schema.ts
   │  ├─ rate-limit.ts  turnstile.ts  email/resend.ts  links.ts
   │  ├─ format.ts               ← Intl number/date/currency per locale
   │  ├─ maps/{config,buildingsLayer,directions,quota}.ts
   │  └─ tour/{deviceCapability,splatAsset,schema}.ts
   ├─ components/
   │  ├─ LocaleSwitcher.tsx  DirectionalIcon.tsx
   │  ├─ maps/{NeighborhoodFlyover,MapLibreFlyover,Google3DFlyover,NeighborhoodMap2D}.tsx
   │  ├─ tour/{TourLauncher,SplatTour.client,AutoFlyover,Fallback360,FallbackGallery}.tsx
   │  ├─ forms/{ContactForm,ViewingForm}.tsx
   │  └─ contact/ContactChannels.tsx
   └─ app/
      ├─ globals.css             ← @import "tailwindcss"; @theme tokens + Arabic font rule
      ├─ api/auth/[...path]/route.ts  ← Neon Auth catch-all handler (auth.handler())
      ├─ actions/submit-lead.ts  ← 'use server' lead pipeline
      └─ [locale]/
         ├─ layout.tsx           ← <html lang dir> + NextIntlClientProvider + Motion/Lenis providers
         ├─ page.tsx             ← Home
         ├─ listings/
         │  ├─ page.tsx          ← index + filters (URL-synced)
         │  ├─ [slug]/page.tsx   ← detail (ISR) — gallery, flyover, 3D tour, lead capture
         │  └─ [slug]/opengraph-image.tsx
         ├─ about/page.tsx  contact/page.tsx
         ├─ sitemap.ts  robots.ts
         └─ admin/
            ├─ layout.tsx        ← server-side Neon Auth claims check (defense-in-depth)
            ├─ page.tsx          ← dashboard (mock widgets)
            ├─ listings/...      ← real CRUD + media manager + location picker + 3D-upload flow
            ├─ leads/page.tsx    ← kanban (CLICKABLE MOCK in demo)
            ├─ calendar/page.tsx ← (CLICKABLE MOCK in demo)
            └─ settings/page.tsx
```

> **Integration note (important):** there is exactly **one** `proxy.ts`. It must compose three concerns **in this order**: (1) next-intl `createMiddleware` locale routing, (2) **Neon Auth** session/JWT refresh (`auth.middleware()`), (3) CSP nonce + security headers. `proxy.ts` alone is NOT the authz boundary — `/admin` is independently re-checked server-side in `admin/layout.tsx`.

---

## 4. Data model (Neon serverless Postgres)

Six tables, all RLS-enabled (Neon RLS via `pg_session_jwt`). Public visitors read **only published** listings + their media + agent profile, and can **insert leads** (through a trusted Server Action). Everything else is admin-only. **Blobs live in R2; Postgres holds only URLs/keys + metadata.**

```
agent_profile   (singleton: name, title, photo_url, phone, whatsapp, email, socials jsonb, bio jsonb {tr,en,ar,ru})
listings        (uuid pk, status enum[draft|published|sold|reserved], price numeric, currency,
                 property_type, bedrooms, bathrooms, area_m2, lat, lng,        ← the realtor's pin = entire flyover UX
                 features jsonb, hero_media_id, splat_status enum[none|processing|ready|failed],
                 splat_format, splat_url, panorama_url, flyover_waypoints jsonb,
                 use_google_3d bool default false, flyover_style default 'dark', timestamps, created_by)
listing_translations (listing_id fk, locale check in (tr,en,ar,ru), title, description,
                      neighborhood_blurb, slug, PK(listing_id, locale))
listing_media   (listing_id fk, type[image|video|floorplan], r2_key, url, thumb_url, width, height,
                 sort_order, alt jsonb)                                        ← url/r2_key point at R2
leads           (listing_id fk null, name, email, phone, message, preferred_date,
                 locale, status default 'new', source[form|whatsapp], page_url,
                 turnstile_hostname, created_at)
viewings        (lead_id fk, listing_id fk, scheduled_at, notes, status)       ← seeded mock for calendar demo
```

**Authz model (Neon RLS)**
- Enable the **Neon Data API / RLS** on the branch (this auto-installs `pg_session_jwt`); register the **Neon Auth JWKS URL** with the project.
- `is_admin()` = `auth.user_id() = '<owner Neon-Auth sub>'` (the single admin's user id). `SECURITY DEFINER`, locked `search_path`. (`auth.user_id()` returns text = the JWT `sub`; `auth.uid()` is the uuid cast if the sub is a UUID.)
- `agent_profile`: public SELECT `true`; write `is_admin()`.
- `listings`: public SELECT `status='published'`; write `is_admin()`.
- `listing_translations` / `listing_media`: public SELECT only when parent listing is published (`EXISTS`); write `is_admin()`.
- `leads`: **INSERT** allowed for the public/unauthenticated session (`WITH CHECK true`, shape-constrained); **no public SELECT** (default-deny) → reads `is_admin()` only. The public form posts through a **trusted Server Action** (server-only Neon connection); the browser never queries `leads`.
- `viewings`: admin-only (demo mock data seeded).
- Public reads are served by Next.js **server code** (Server Components) over a connection whose session is either anonymous (RLS exposes published-only) or unset; admin writes run under the **Neon Auth JWT session** so `auth.user_id()` resolves. *(Exact server↔JWT session wiring — direct SQL `jwt_session_init` vs Data API — finalized at M3.)*

**Object storage (Cloudflare R2)** — three logical areas:
- **images** — public read (custom domain in prod; `r2.dev` only in dev). Validate `image/jpeg|png|webp|avif`, ~10 MB cap.
- **splats (processed)** — public read of the optimized asset, ~100 MB cap.
- **splats-raw** — **private**, admin-only, raw captures, ~512 MB cap. Never public.
- Admin uploads go through a **presigned PUT** issued by a server route (auth-checked; Node.js runtime; CORS configured on the bucket). Public URLs are built from `R2_PUBLIC_BASE_URL`. RLS protects the metadata rows in Neon; R2 (private bucket + presigned URLs, or public custom domain) protects the blobs. Validate type/size **before** issuing the presigned URL.

**Auth (Neon Auth):** `@neondatabase/auth` (Better Auth) with **email-OTP magic-link**. Restrict sign-in to the single owner via a Better Auth **`before` hook** that rejects any email ≠ the admin address (custom code, not a console toggle). Gate `/admin` in **two layers** — `proxy.ts` session refresh **and** a server-side claims check in `admin/layout.tsx`. Never trust the client for authz.

---

## 5. Subsystem decisions (condensed)

### 5.1 i18n + RTL + typography
- next-intl locale-prefixed routes (`/tr /en /ar /ru`, default `tr`, `localePrefix: 'always'`).
- `<html lang={locale} dir={getLocaleDirection(locale)}>` — `rtl` only for `ar`.
- **RTL = Tailwind v4 native logical utilities** (`ms/me`, `ps/pe`, `start/end`, `text-start/end`, `rounded-s/e`). No RTL plugin. Reserve `rtl:`/`ltr:` variants only for transforms & **icon mirroring** (logical CSS does not mirror transforms — also invert Motion x-offsets under RTL).
- Turkish correctness: **must** include `latin-ext` subset or `ı/İ/ş/ğ` silently break in the default locale.
- Arabic font conditionally classed so it preloads **only on `/ar`**.
- Listing **content** lives per-locale in DB; only UI chrome is in `messages/*.json`.

### 5.2 Immersive 3D tour (highest-risk feature)
- Renderer **Spark 2.1.0** (three.js-native, WebGL2 ~98% device coverage, mobile splat-paging).
- **Capture (free, manual):** Scaniverse on-device → export PLY. (Luma consumer app is the higher-quality alternative; **no API path exists** — see correction #1.)
- **Delivery:** chunked `.RAD` LOD streamed via HTTP Range for non-iOS; **`.ksplat` (PLY-family) for iOS** to dodge the SPZ/SOG worker crash (#262). SOG only as a non-iOS size win. Assets hosted on **R2**.
- **Hard rules:** lazy-load the whole pipeline **behind an explicit tap** (`next/dynamic ssr:false`), capability-gate on `splat_status='ready'` + WebGL2 + device tier, add a **load-timeout → fallback** (covers the silent iOS hang), dispose renderer/context on unmount.
- **Fallback chain:** splat → 360° panorama → photo gallery. Never a broken canvas.
- Auto-flyover *inside* the tour = client-side keyframed camera path (free), not a paid service.

### 5.3 Maps: auto bird's-eye flyover + 2D neighborhood
- **Default = MapLibre GL JS 5.24.0** (free, no token): pin lat/lng → page auto-renders 3D terrain (`setTerrain` on Mapterhorn DEM) + extruded OSM buildings (`fill-extrusion`) + premium dark style + continuous `rotateTo` orbit in `requestAnimationFrame`. This *is* the "pin-and-done kuşbakışı" UX.
- Single swappable component `<NeighborhoodFlyover lat lng provider />`.
- **Production reliability:** the free OpenFreeMap + Mapterhorn endpoints are donation-funded, no SLA → **self-host both** for production (env-swapped URLs, zero code change; DEM PMTiles on R2). Demo uses public endpoints.
- **Tier-B (optional):** Google Photorealistic 3D Tiles via `Map3DElement` for one flagged hero listing — referrer-restricted key, server-side monthly request cap, silent fallback to MapLibre. Off by default.
- 2D map: second MapLibre instance + POI markers + universal `?api=1` Google Maps directions deep link.
- Perf: lazy-mount on scroll-into-view, pause orbit off-screen (IntersectionObserver), respect `prefers-reduced-motion` (static tilted frame).

### 5.4 Forms, leads, email, anti-bot, security
- One React-19 `<form action={serverAction}>` + `useActionState`. Server Action order: **zod parse → honeypot + min-fill-time → rate-limit by IP → verify Turnstile → insert lead (trusted Neon server connection, server-only) → Resend notify**.
- **Turnstile** (`@marsidev/react-turnstile`) over hCaptcha — free, effectively uncapped, cleanest DX.
- **Resend** demo sends from `onboarding@resend.dev` to the agent's own inbox (the only deliverable target without a verified domain — which is exactly the notification case). Visitor auto-reply needs a **verified domain → pre-production task**.
- **Rate limit** Upstash sliding window (e.g. 5/10min/IP) — in-memory won't work on serverless.
- **CSP:** strict nonce-based in `proxy.ts`, allowlist `challenges.cloudflare.com`. Apply strict nonce CSP to **form routes only**; keep marketing/listing pages on a static header CSP so they stay CDN-cached.
- Secrets server-only (`import 'server-only'` in `neon/db.ts`, `r2/client.ts`, `email/resend.ts`); **Neon connection strings + Neon Auth cookie secret + R2 secret keys are NEVER `NEXT_PUBLIC_`**.
- WhatsApp `wa.me` deep link + `tel:`/`mailto:`, all locale-aware, `encodeURIComponent` the prefilled message.

### 5.5 Animation, performance, SEO
- **Motion 12.40.0** with `LazyMotion` + `m` (34kb→~4.6kb), transform/opacity only, `MotionConfig reducedMotion="user"`. **Lenis 1.3.23** gated on reduced-motion.
- **View Transitions = progressive enhancement only** (correction #3): in-app/same-document transitions are safe; cross-route morphs degrade gracefully where Firefox lacks support. Behind `experimental.viewTransition`.
- **Perf:** SSG + ISR (`generateStaticParams` over listings×locales, `export const revalidate`, on-demand `revalidatePath` from admin edits), `next/image`, dynamic-import all 3D, font subsetting. Targets LCP <2.5s / INP <200ms / CLS <0.1 on mid-range mobile.
- **SEO:** per-locale Metadata, `hreflang` + canonical for 4 locales, `schema.org` `RealEstateListing`/`Residence` + `Offer` JSON-LD, per-locale `sitemap.ts`/`robots.ts`, dynamic per-listing OG via `next/og`.

---

## 6. Ordered build milestones (supersedes `plan.md` §15)

Dependency-aware. Each milestone ends in something runnable/reviewable. **This session: 1→3, stop-and-review after each.**

0. **Pre-flight:** Neon already provisioned (connection strings in hand). **Need before M3:** R2 credentials (account id, access keys, bucket, public base URL) + the admin email for the auth allowlist. Demo content needed by M4.
1. **Scaffold:** `pnpm create next-app` → pin all versions per §1 (no `^`) → Tailwind v4 CSS-first sanity (Windows/Turbopack check, `next dev --webpack` fallback documented) → commit lockfile.
2. **i18n + RTL skeleton:** `routing/request/navigation`, `proxy.ts` (locale middleware only for now), `[locale]/layout` with `lang/dir`, fonts, `messages/*.json` stubs, LocaleSwitcher. **Verify `/ar` mirrors and Turkish glyphs render** before building UI.
3. **Neon + Auth + RLS + R2 foundation:** Neon serverless client (pooled); `migrations/*.sql` (schema + Neon RLS policies with `auth.user_id()`/`is_admin()`) applied via the **unpooled** string; Neon Auth email-OTP wired (admin-only via Better Auth before-hook); fold Neon Auth session into `proxy.ts` **after** the locale middleware **plus** a server-side claims check in `admin/layout`; R2 client + one tested image upload→public-URL flow. **Smoke-test RLS:** public reads published listings only; admin can write; lead INSERT allowed publicly, lead SELECT admin-only.
4. **Seed + public shell:** seed migration (1–2 listings × 4 locales + mock leads/viewings) → Home + Listings index (URL-synced filters) + Listing detail scaffold from seed data (ISR).
5. **Media subsystems:** gallery/lightbox → `<NeighborhoodFlyover>` (MapLibre tier) → **Spark 3DGS viewer with one real captured splat** + fallback chain → 2D POI map. (Capture the real splat early — it's the demo's centerpiece.)
6. **UX polish:** Motion + Lenis + reduced-motion + View-Transition progressive enhancement + micro-interactions.
7. **Leads & contact:** forms → Server Action pipeline (Turnstile + Upstash + zod + Resend) → WhatsApp/tel/mailto → CSP + security headers in `proxy.ts`.
8. **Admin:** real listing CRUD + media manager + location picker (pin = live flyover preview) + 3D-upload flow (accepts a **pre-built** asset; no CLI for the realtor) + **clickable mock** kanban & calendar.
9. **SEO + perf pass:** metadata, hreflang, JSON-LD, sitemaps, OG images; hit the CWV budget on a real mid-range phone.
10. **Demo content + QA:** finalize pitch listings, hero, and full QA on phone/tablet/desktop across all 4 languages (Arabic RTL as a first-class pass).
11. **Deploy (when you want a public URL):** ensure a Neon prod branch + R2 custom domain; set Vercel env vars (Neon strings, `NEON_AUTH_*`, `R2_*`, Resend, Turnstile, Upstash); deploy; verify a Resend domain to enable visitor auto-replies.

---

## 7. Open decisions

**Resolved:**
- **Stack override** → Neon + Neon Auth + Cloudflare R2 (applied throughout this doc).
- **DB provisioning** → Neon already created (pooled + unpooled strings in hand). No Docker, no local DB.

**Needed before / at M3:**
1. **R2 credentials.** `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, bucket name(s), and `R2_PUBLIC_BASE_URL`. I cannot do the M3 upload-flow test without these.
2. **Admin email** for the Neon Auth single-owner allowlist (the only address allowed to sign in).

**Needed by Milestone 4 (not now):**
3. **Demo content.** Target city/neighborhoods (Istanbul? Antalya?), **agent brand** (name — `mehmetvefa`?, photo, bio, phone, WhatsApp number, socials), which 1–2 listings to feature, and one real space I can capture as the 3DGS tour.

**Decide before public deploy (Milestone 11):**
4. **Hosting:** Vercel **Pro $20/mo** (commercial live site) vs demo-only-on-free vs self-host.
5. **Resend domain.** Demo = agent-inbox notifications only (no domain needed). Verify the agent's domain pre-launch to enable visitor auto-replies.

**My recommended defaults (proceed unless you object):**
6. **Migrations:** raw `migrations/*.sql` + a tiny runner (RLS policies stay first-class SQL). Drizzle/node-pg-migrate available if you'd rather.
7. TypeScript: stay on scaffold **5.x** for the demo; revisit TS 6 later.
8. Flyover: **MapLibre live** (free, automatic) as default; Google 3D Tiles **off**; React Compiler **off** for v1.

---

## 8. Top risks (carried from research)

| Risk | Sev | Mitigation |
|---|---|---|
| iOS Safari silently crashes on SPZ/SOG splats (#262) | High | Serve `.ksplat` to iOS; load-timeout → fallback. |
| Splat asset size (100s of MB) on mobile data | High | Small scenes, chunked `.RAD` streaming, explicit-tap gate. |
| `@neondatabase/auth` is **beta** — API churn / breaking minors | Med | Pin EXACT `0.4.2-beta`; isolate all auth calls behind `src/lib/auth/*`; watch the changelog before bumping. |
| R2 raw captures or admin uploads exposed publicly | High | Raw bucket **private**; uploads via auth-checked presigned PUT; public only via custom domain; never ship `r2.dev` to prod. |
| Neon RLS misconfig (wrong helper / unset JWT session) lets public read drafts or write | High | Use `auth.user_id()`/`is_admin()`; smoke-test with an anon session; default-deny; re-verify after every migration. |
| Google 3D Tiles / Veo runaway billing | High | Flagged off by default + GCP budget cap + server-side request cap. |
| Vercel Hobby non-commercial / auto-pause on live site | High | Pro for production; Hobby only for dev/preview. |
| Tailwind v4 + Turbopack on Windows | Med | Pin 4.3.1; `next dev --webpack` fallback documented. |
| Free map endpoints have no SLA | Med | Self-host OpenFreeMap + Mapterhorn for production (DEM on R2). |
| View Transitions Firefox gap | Med | Progressive enhancement, never load-bearing. |
| Turkish glyphs drop without `latin-ext` | Med | Always subset `latin-ext`; visually verify `/tr`. |
| Neon pooled vs unpooled mix-up (migrations on pooled fail) | Med | App runtime = pooled; **migrations/DDL = unpooled**; encode in `scripts/migrate.ts`. |

---

*Sources: every version and price above was verified against live npm registry / official pricing & docs pages in June 2026. Full citations and the per-subsystem deep-dive are in the workflow transcript; the Neon/R2 integration facts are in the research brief for this session.*
