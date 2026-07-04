# Build Plan — Premium Real Estate Agent Website

> Concrete, decision-resolved, version-pinned implementation blueprint derived from `plan.md`.
> **Status: building. M1 (scaffold) + M2 (i18n/RTL) done; M3 (DB + placeholder-auth + RLS + storage) in progress.**
> All versions and prices verified against live sources in **June 2026** (not training memory).
> Target project root: `D:\repos\mehmetvefa`

> **Stack update (2026-07): combined onto Supabase — DB = Supabase Postgres via the porsager `postgres` driver; object storage = Supabase Storage (service-role). Neon / AWS-SDK-S3 / s3rver references below are historical.** Runtime DB env is `DATABASE_URL` (Supabase pooler); migrations run via `scripts/migrate.mjs` (the `pg` package) over `DATABASE_URL_UNPOOLED`. Storage env is `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` + `STORAGE_BUCKET` (default `mehmetvefa-media`). The 3D tour viewer is **PlayCanvas gsplat** (not Spark). Placeholder jose admin-auth is unchanged.

> ### ⚠️ STACK OVERRIDES (data/auth/storage) — supersede any Supabase/R2 mention below
> _Historical (pre-2026-07 "combine"). The banner above is now authoritative: DB = Supabase Postgres (porsager `postgres` driver); storage = Supabase Storage (service-role). Keep the auth note below — it is still current._
> - **Database:** ~~**Neon** (serverless Postgres, `eu-central-1`, already provisioned — pooled + unpooled connection strings in hand).~~ → **Supabase Postgres** via the porsager `postgres` driver (`prepare:false`, `search_path` pinned to `mehmetvefa,public`); runtime `DATABASE_URL` = Supabase pooler.
> - **Auth (demo):** **placeholder** — a simple `/admin/login` (username/password, env-configurable, default `admin`/`admin123`) issuing a `jose`-signed httpOnly session cookie. **(Still current.)** **Neon Auth** (`@neondatabase/auth`, email-OTP) is staged for later.
> - **Authz:** RLS policies are written + enabled (verified via `SET ROLE app_anon`), but the demo enforces admin/public access in **app code** (placeholder session + published-only queries). The runtime Supabase connection is privileged and **bypasses RLS**, so app code is the enforcement boundary (public reads filter `status='published'`; admin mutations call `requireAdmin`).
> - **Storage:** ~~**S3-compatible, provider-agnostic** — code against the **AWS SDK v3** S3 API only (no provider SDK), configured via `S3_*` env vars. Local dev = **s3rver** (in-project npm S3 mock, no Docker). Deploy provider (Cloudflare R2 / Supabase Storage / Vercel Blob) chosen by env only.~~ → **Supabase Storage** (native REST, authenticated with `SUPABASE_SERVICE_ROLE_KEY`), bucket `STORAGE_BUCKET` (default `mehmetvefa-media`). Postgres holds URLs/keys + metadata; the object store holds the blobs.
>
> Everything else stays as written (Next.js 16 + `proxy.ts`, next-intl 4 RTL-first, Tailwind v4, Motion/Lenis, MapLibre flyover, **PlayCanvas gsplat** splat viewer, security checklist, SEO, demo-vs-phase-2).

---

## 0. TL;DR — what this plan changes vs `plan.md`

`plan.md` is sound, but live fact-checking forced material corrections. Read these first.

| # | What `plan.md` assumed | Reality (verified June 2026) | Impact |
|---|---|---|---|
| 1 | **Luma API** generates splats from raw video | **No public Luma video→3DGS API exists anymore.** | "raw video → Luma → splat" is dead; capture stays a manual free step (Scaniverse); paid alt = **KIRI Engine (~$1/scan)**. |
| 2 | Middleware lives in `middleware.ts` | **Next.js 16 renamed it to `proxy.ts`** (exported fn `proxy`). | One file hosts locale routing + admin gate (+ CSP at M7). |
| 3 | View Transitions for cross-page morphs | **Cross-document transitions NOT broadly supported** (Firefox gap, ~82%). | Route morphs = progressive enhancement only. |
| 4 | 3DGS compression = "SOGS" | Current format = **SOG**; iOS Safari silently crashes on SPZ/SOG (Spark #262). | Serve **`.ksplat` to iOS**; renderer = **Spark 2.1.0**. |
| 5 | Supabase backend | **DB + storage now on Supabase** (combined 2026-07): Supabase Postgres via the porsager `postgres` driver + Supabase Storage (service-role). _(This row historically read "Overridden → Neon + S3-compatible storage"; that Neon/s3rver detour is superseded.)_ | Demo uses a **placeholder admin login** (jose cookie); no managed-auth dependency. |
| 6 | Vercel free hosting | **Vercel Hobby is non-commercial only.** Live site needs **Pro ($20/mo)**. | Production floor ≈ **$20/mo**, traffic-independent. |

**Net cost truth:** demo = **$0/mo** (Supabase Free — Postgres + Storage — + Vercel Hobby + free maps + Resend Free + Turnstile). Live site floor ≈ **$20/mo** (Vercel Pro). Google 3D Tiles / Veo are optional and flagged OFF.

---

## 1. Resolved tech stack (pinned versions)

> **Stack update (2026-07): combined onto Supabase.** DB driver is now porsager `postgres` (`prepare:false`, `search_path 'mehmetvefa,public'`) against **Supabase Postgres**; object storage is **Supabase Storage** (native REST, service-role). The `@neondatabase/serverless`, `@aws-sdk/*`, and `s3rver` rows below are **historical** — the packages may still sit in `package.json` but are no longer the runtime path. The `three` / `@sparkjsdev/spark` rows are also superseded: the actual viewer is **PlayCanvas gsplat** (`playcanvas`).

Pin exact versions (no `^`) in `package.json`; commit `pnpm-lock.yaml`.

| Package | Version | Notes |
|---|---|---|
| `next` | **16.2.9** | App Router, Turbopack default. Middleware → `proxy.ts`. Min Node ≥20.9. |
| `react` / `react-dom` | **19.2.7** | Pin together. |
| `typescript` | **5.9.3** | TS 6 deferred. |
| `tailwindcss` + `@tailwindcss/postcss` | **4.3.1** | CSS-first (no `tailwind.config.js`). |
| `next-intl` | **4.13.0** | App Router locale routing, RTL, typed messages. |
| `postgres` (porsager) | **^3.4.9** | **Current DB driver.** Speaks to **Supabase Postgres**; `prepare:false` (Supabase txn pooler / Vercel-safe); connection `search_path` pinned to `mehmetvefa,public`. Runtime `DATABASE_URL` = Supabase pooler. |
| `@neondatabase/serverless` | **1.1.0** | _Historical (pre-2026-07). Superseded by the porsager `postgres` driver above._ |
| `jose` | **6.2.3** | Signs/verifies the placeholder admin session JWT (edge-safe, Web Crypto). |
| `playcanvas` | **^2.20.4** | **Current 3DGS viewer** (lazy-imported gsplat). Loads a pre-made `.ply`/compressed-`.ply`/`.sog` splat; orbit + auto-frame. *(M5)* |
| `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` | **3.1072.0** | _Historical (pre-2026-07). Superseded by Supabase Storage (native REST, service-role); may remain in `package.json`._ |
| `pg` *(dev)* | **8.21.0** | Migration runner over `DATABASE_URL_UNPOOLED` (multi-statement DDL incl. dollar-quoted fns). |
| `s3rver` *(dev)* | **3.7.1** | _Historical (pre-2026-07) local S3 mock. Superseded by Supabase Storage._ |
| `zod` | **4.4.3** | All form + env validation. |
| `motion` | **12.40.0** | framer-motion successor; `LazyMotion` + `m`. *(M6)* |
| `lenis` | **1.3.23** | Smooth scroll; reduced-motion gated. *(M6)* |
| ~~`three`~~ | ~~0.184.0~~ | _Historical Spark peer. Superseded by `playcanvas`._ |
| ~~`@sparkjsdev/spark`~~ | ~~2.1.0~~ | _Historical 3DGS renderer. Superseded by the PlayCanvas gsplat viewer._ |
| `maplibre-gl` | **5.24.0** | Flyover + 2D maps (free, no token). *(M5)* |
| `pmtiles` | **4.4.1** | Self-hosted DEM/basemap (prod). *(M5)* |
| `resend` | **6.12.4** | Lead email. *(M7)* |
| `@marsidev/react-turnstile` | **1.5.3** | Turnstile widget. *(M7)* |
| `@upstash/ratelimit` + `@upstash/redis` | **2.0.8 / 1.38.0** | Form rate limit. *(M7)* |
| Fonts | next/font | IBM Plex Sans (`latin`+`latin-ext`+`cyrillic`); IBM Plex Sans Arabic only on `ar`. |
| *(deferred)* `@neondatabase/auth` | 0.4.2-beta | Neon Auth (email-OTP) — historical post-demo plan; the placeholder jose login remains current. |

**Package manager:** pnpm (`pnpm-workspace.yaml` declares `packages: ['.']`; local pnpm 9.15.9, `packageManager` pins **10.15.0** — Vercel uses 10.15.0). **Hosting:** Vercel (Pro for production). **DB/Storage:** **Supabase Postgres** (porsager `postgres` driver) + **Supabase Storage** (service-role).

---

## 2. Cost model

> **Stack update (2026-07): combined onto Supabase.** DB + object storage are now both **Supabase** (Postgres via the porsager `postgres` driver + Supabase Storage). The Neon / s3rver / "S3 provider" phrasing below is historical; substitute "Supabase Free (Postgres + Storage)". The $0-demo / ~$20-prod totals are unchanged (Supabase Free tier + Vercel).

### Local development = **$0, no accounts**
`pnpm dev` connects to **cloud Supabase Postgres** (via `DATABASE_URL`, the pooler — no local DB, no Docker) and uploads to **Supabase Storage** (service-role). Turnstile uses test keys, rate-limiting no-op'd, Resend logs. Secrets in `.env.local` (gitignored, server-only).

### Demo (public URL) = **$0/month**
Vercel Hobby · Supabase Free (Postgres + Storage) · MapLibre + free tiles · self-hosted splat · Resend Free · Turnstile Free.

### Production (~5k visitors/mo) ≈ **$20/mo**
Vercel **Pro $20** (mandatory, commercial) · Supabase Free (likely) · maps/splats/Resend/Turnstile $0. Google 3D Tiles / Veo stay flagged OFF.

---

## 3. Project structure

```
D:\repos\mehmetvefa\
├─ BUILD-PLAN.md   COSTS.md
├─ package.json   pnpm-lock.yaml   pnpm-workspace.yaml
├─ next.config.ts   postcss.config.mjs   eslint.config.mjs   .prettierrc   tsconfig.json
├─ .env.local                     ← gitignored; DATABASE_URL(+_UNPOOLED, Supabase), SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, STORAGE_BUCKET, ADMIN_* (was S3_*; auto-translate is keyless: Google→MyMemory)
├─ messages/{tr,en,ar,ru}.json    ← UI strings only
├─ migrations/
│  ├─ 0001_init_schema.sql        ← 6 tables + enums
│  └─ 0002_rls_policies.sql       ← enable RLS + policies + app_anon role (verified via SET ROLE)
├─ scripts/
│  ├─ migrate.mjs                 ← applies migrations/*.sql over the UNPOOLED string (pg)
│  ├─ dev-s3.mjs                  ← starts the local s3rver S3 mock (localhost:4568)
│  ├─ smoke-rls.mjs               ← SET ROLE app_anon → published-only reads + lead insert/deny
│  └─ smoke-s3.mjs                ← upload an image → fetch its public URL (200)
└─ src/
   ├─ proxy.ts                    ← /admin/* → session-cookie gate; everything else → next-intl
   ├─ i18n/{routing,request,navigation}.ts
   ├─ styles/fonts.ts   global.d.ts
   ├─ lib/
   │  ├─ env.ts                   ← zod-validated env (public vs server-only split)
   │  ├─ neon/db.ts               ← porsager `postgres` client → Supabase Postgres (prepare:false, search_path 'mehmetvefa,public'); import 'server-only'  [dir name kept]
   │  ├─ auth/session.ts          ← jose sign/verify of the placeholder admin session; import 'server-only'
   │  └─ s3/client.ts             ← Supabase Storage client (native REST, service-role) — uploadObject + publicUrl  [dir name kept; was AWS SDK v3]
   ├─ components/LocaleSwitcher.tsx
   └─ app/
      ├─ globals.css   favicon.ico
      ├─ (site)/                  ← public site — its own root <html> (multiple root layouts)
      │  └─ [locale]/
      │     ├─ layout.tsx         ← <html lang dir> + NextIntlClientProvider
      │     ├─ page.tsx           ← Home
      │     └─ listings/ about/ contact/ … (M4+)
      └─ (admin)/                 ← admin — its own root <html>, locale-independent
         └─ admin/
            ├─ layout.tsx         ← admin root <html> shell
            ├─ login/page.tsx     ← placeholder login (admin/admin123)
            ├─ actions.ts         ← 'use server' login/logout (jose session cookie)
            └─ (protected)/
               ├─ layout.tsx      ← server-side session gate (redirect → /admin/login)
               └─ page.tsx        ← dashboard (mock widgets)  [route: /admin]
```

> **Integration note:** there is exactly **one** `proxy.ts`. For `/admin/*` it checks the placeholder session cookie (redirect to `/admin/login` if absent, except the login route); for everything else it runs the next-intl locale middleware. CSP/security headers fold in at M7. `proxy.ts` is NOT the only authz boundary — the `(protected)` admin layout re-checks the session server-side.
>
> **Multiple root layouts:** `(site)` and `(admin)` are route groups, each with its own `<html>`, so the public site is locale-prefixed (`/tr`) while admin is top-level (`/admin`). No `app/layout.tsx`.

---

## 4. Data model (Supabase Postgres)

> **Stack update (2026-07): combined onto Supabase.** DB is **Supabase Postgres** reached via the porsager `postgres` driver (`search_path 'mehmetvefa,public'`); the object store is **Supabase Storage** (service-role). "Neon" / "S3" / "owner connection" phrasing below is historical — read it as "the privileged Supabase connection". The schema, table shapes, and policy *intent* are unchanged.

Six tables, all RLS-enabled. Public visitors read **only published** listings + their media + agent profile, and can **insert leads**. Blobs live in the object store; Postgres holds only URLs/keys + metadata.

```
agent_profile   (singleton: name, title, photo_url, phone, whatsapp, email, socials jsonb, bio jsonb {tr,en,ar,ru})
listings        (uuid pk, status enum[draft|published|sold|reserved], price numeric, currency,
                 property_type, bedrooms, bathrooms, area_m2, lat, lng, features jsonb, hero_media_id,
                 splat_status enum[none|processing|ready|failed], splat_format, splat_url, panorama_url,
                 flyover_waypoints jsonb, use_google_3d bool default false, flyover_style default 'dark',
                 created_at, updated_at, created_by)
listing_translations (listing_id fk, locale check in (tr,en,ar,ru), title, description,
                      neighborhood_blurb, slug, PK(listing_id, locale))
listing_media   (listing_id fk, type[image|video|floorplan], s3_key, url, thumb_url, width, height,
                 sort_order, alt jsonb)                                        ← url/s3_key point at the object store
leads           (listing_id fk null, name, email, phone, message, preferred_date,
                 locale, status default 'new', source[form|whatsapp], page_url, turnstile_hostname, created_at)
viewings        (lead_id fk, listing_id fk, scheduled_at, notes, status)       ← seeded mock for calendar demo
```

**Authz model (demo = app-enforced; RLS staged)**
- Migrations **enable RLS** on every table and define policies + a non-login **`app_anon`** role (granted to the owner so it's reachable via `SET ROLE`). `is_admin()` is written JWT-ready (`auth.user_id() = '<owner sub>'`) for when Neon Auth lands.
- Policy intent: `agent_profile` public SELECT; `listings`/`listing_translations`/`listing_media` public SELECT only when published; `leads` public INSERT but **no** public SELECT; `viewings` admin-only.
- **Reality of the demo:** the app connects over a **privileged Supabase connection (which bypasses RLS)**, so enforcement is in **app code** — public pages query `WHERE status='published'`, admin mutations call `requireAdmin` (placeholder session). RLS correctness was **proven** by `scripts/smoke-rls.mjs` (`SET ROLE app_anon` → published only, can INSERT a lead, cannot SELECT leads). _(Historically the owner connection was Neon; runtime RLS-by-JWT was staged for Neon Auth. Now: Supabase connection is privileged, app code stays the boundary.)_

**Object storage — Supabase Storage (service-role)** — native REST API authenticated with `SUPABASE_SERVICE_ROLE_KEY` (server-only), bucket `STORAGE_BUCKET` (default `mehmetvefa-media`); surface is `uploadObject` + `publicUrl` (`src/lib/s3/client.ts`, dir name kept). Uploads go through an auth-checked server route; Postgres holds only keys/URLs + metadata. _Historical (pre-2026-07): provider-agnostic AWS SDK v3 over `S3_*` env (`S3_ENDPOINT`/`S3_REGION`/`S3_ACCESS_KEY_ID`/`S3_SECRET_ACCESS_KEY`/`S3_BUCKET`/`S3_PUBLIC_BASE_URL`/`S3_FORCE_PATH_STYLE`), local s3rver, logical prefixes images / splats / splats-raw (private presigned PUT). To move to R2 later, restore the S3-SDK client — an env-only concern there._

**Auth (demo placeholder) — unchanged:** a `/admin/login` form (username + password, env `ADMIN_USERNAME`/`ADMIN_PASSWORD`, default `admin`/`admin123`) issues a **`jose`-signed httpOnly session cookie** (`ADMIN_SESSION_SECRET`). Admin is **top-level** (not locale-prefixed) via the `(admin)` route group. Gated in **two layers** — `proxy.ts` cookie check **and** a server-side verify in the `(protected)` admin layout. **This must be hardened/replaced before any public launch.** _(Neon Auth email-OTP was the staged post-demo upgrade behind `src/lib/auth/*`; that plan is historical, but the "replace before launch" risk stands.)_

---

## 5. Subsystem decisions (condensed)

### 5.1 i18n + RTL + typography
- next-intl locale-prefixed routes (`/tr /en /ar /ru`, default `tr`, `localePrefix: 'always'`); `<html lang dir>` with `dir=rtl` only for `ar`.
- RTL = Tailwind v4 native logical utilities; `rtl:`/`ltr:` only for transforms + icon mirroring.
- Turkish needs `latin-ext`; Arabic face loads only on `/ar`. Listing content lives per-locale in DB.

### 5.2 Immersive 3D tour (M5)
- **PlayCanvas gsplat viewer** (`playcanvas`, WebGL2), lazy-imported so it only enters the bundle when a tour is opened; viewer-only for a **pre-made** splat (`.ply`/compressed-`.ply`/`.sog`) — no auto-generation pipeline. Capture stays a manual step. Orbit + auto-frame; on any load/GPU error it calls back so the host falls back to the cover photo. Assets on Supabase Storage. _(Historical: Spark 2.1.0 on three.js, `.ksplat` to iOS for #262, SOG elsewhere.)_

### 5.3 Maps (M5)
- MapLibre 5.24.0 default flyover (terrain + extruded buildings + orbit), free, no token; self-host tiles for prod. Google 3D Tiles optional per-listing, off by default. 2D POI map + `?api=1` directions deep link.

### 5.4 Forms, leads, email, anti-bot, security (M7)
- Server Action: zod → honeypot/min-fill → rate-limit → Turnstile → insert lead (privileged Supabase connection, server-only) → Resend notify. Turnstile over hCaptcha. CSP nonce in `proxy.ts` for form routes. WhatsApp/tel/mailto deep links.

### 5.5 Animation, performance, SEO (M6/M9)
- Motion 12.40.0 (`LazyMotion`+`m`), Lenis reduced-motion gated. View Transitions = progressive enhancement. SSG/ISR, `next/image`, dynamic-import 3D. Per-locale metadata, hreflang, JSON-LD, sitemaps, OG via `next/og`.

---

## 6. Ordered build milestones

Each ends in something runnable/reviewable. **Status: M1–M9 complete (full MVP — public site, maps flyover + 2D, 3DGS tour, lead capture, admin mocks, animations, SEO). Remaining: M10 final real content (agent brand + photos + a real scan) and M11 deploy.**

0. **Pre-flight:** Neon provisioned (strings in hand); local S3 = s3rver (no account); admin = placeholder. Demo content needed by M4. (Cloud storage provider + Neon Auth + hosting decided at deploy, M11.)
1. ✅ **Scaffold** — Next 16, pinned versions, Tailwind v4 builds on Windows.
2. ✅ **i18n + RTL skeleton** — next-intl 4, `/tr /en /ar /ru`, Arabic RTL verified.
3. **Neon + placeholder-auth + RLS + S3 foundation:** Neon serverless client (pooled) + `pg` migration runner (unpooled); `migrations/*.sql` (6-table schema + RLS policies + `app_anon` role); placeholder `/admin/login` (admin/admin123 → `jose` cookie) in a top-level `(admin)` route group, gated in `proxy.ts` + the `(protected)` layout; provider-agnostic S3 client tested against local **s3rver** (image upload → public URL 200). **Smoke-test RLS** via `SET ROLE app_anon`: published-only reads, lead INSERT ok, lead SELECT denied. *(Neon Auth + JWT-RLS deferred.)*
4. **Seed + public shell** — seed listings ×4 locales + mock leads/viewings → Home + Listings index (filters) + Listing detail scaffold (ISR).
5. **Media subsystems** — gallery → `<NeighborhoodFlyover>` (MapLibre) → Spark 3DGS viewer w/ a real splat + fallbacks → 2D map.
6. **UX polish** — Motion + Lenis + reduced-motion + View-Transition PE + micro-interactions.
7. **Leads & contact** — forms → Server Action (Turnstile + Upstash + zod + Resend) → WhatsApp/tel/mailto → CSP + headers in `proxy.ts`.
8. **Admin** — real listing CRUD + media manager + location picker + 3D-upload flow + clickable mock kanban & calendar.
9. **SEO + perf pass** — metadata, hreflang, JSON-LD, sitemaps, OG; hit CWV budget.
10. **Demo content + QA** — finalize pitch listings, hero, full QA on phone/tablet/desktop ×4 languages.
11. **Deploy** — Neon prod branch; pick + wire a real S3 provider (R2/Supabase/Vercel Blob) via env; swap placeholder auth → Neon Auth; Vercel env + deploy; verify a Resend domain.

---

## 7. Open decisions

**Resolved for the demo:** Neon (provisioned); local S3 = s3rver (no account); admin auth = placeholder `/admin/login` (admin/admin123); storage code provider-agnostic. Cloud storage provider + Neon Auth chosen at deploy (M11).

**Needed by Milestone 4:** demo content — target city/neighborhoods, agent brand (name `mehmetvefa`?, photo, bio, phone, WhatsApp, socials), which 1–2 listings, and one real space to 3D-capture.

**Decide before public deploy (M11):** S3 provider (R2/Supabase/Vercel Blob); Neon Auth cutover; Vercel Pro $20/mo; Resend domain.

**Recommended defaults:** migrations = raw SQL + runner; TS 5.x; MapLibre flyover; React Compiler off.

---

## 8. Top risks

| Risk | Sev | Mitigation |
|---|---|---|
| iOS Safari crashes on SPZ/SOG splats (#262) | High | `.ksplat` to iOS; load-timeout → fallback. |
| Splat asset size on mobile | High | Small scenes, chunked `.RAD` streaming, explicit-tap gate. |
| Placeholder admin auth (admin/admin123) reaching prod | High | Demo-only behind `src/lib/auth/*`; swap to Neon Auth before any public deploy; keep `ADMIN_PASSWORD`/`ADMIN_SESSION_SECRET` out of git. |
| Object-store blob exposure (raw captures/admin uploads public) | High | Raw prefix **private**; uploads via auth-checked presigned PUT; public reads only from the public bucket/prefix; secrets server-only. |
| RLS misconfig lets public read drafts | High | Policies + `app_anon`; prove with `smoke-rls.mjs`; app also filters `published`; re-verify after each migration. |
| Vercel Hobby non-commercial on live site | High | Pro for production; Hobby only for dev. |
| Tailwind v4 + Turbopack on Windows | Med | Pin 4.3.1; `next dev --webpack` fallback documented. |
| Neon pooled vs unpooled mix-up | Med | App = pooled; **migrations = unpooled**; encoded in `scripts/migrate.mjs`. |
| View Transitions Firefox gap | Med | Progressive enhancement only. |
| Turkish glyphs drop without `latin-ext` | Med | Always subset `latin-ext`; verified on `/tr`. |

---

*Sources verified against live npm registry / official docs in June 2026. Neon + S3 integration facts captured in this session's research brief.*
