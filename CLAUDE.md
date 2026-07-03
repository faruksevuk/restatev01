# CLAUDE.md — agent guide for emlak-platform

> This file is auto-loaded by Claude Code. It is the fast path to understanding
> the repo. Human onboarding lives in [`SETUP.md`](SETUP.md); the product spec is
> [`docs/PRD.md`](docs/PRD.md) (v2, the single source of truth for product
> decisions). When code and this file disagree, trust the code and fix this file.

## What this is

A Turkish real-estate platform whose **core magic is turning a phone video of a
property into a walkable, photoreal 3D tour** (Gaussian splat), wrapped in an
SEO-ready listing page an agent can share or embed. Around that core is a full
listing CRM: agent panel, public property pages, search, leads, analytics.

## ⚠️ Current state — READ BEFORE CLAIMING ANYTHING WORKS

The **website half is live and functional**; the **3D-tour generation half is
built but has never run**. Do not describe the tour pipeline as working.

**Works today (deployed):** auth (register/login), listing CRUD (create/edit/
publish, photos, map, price), public property pages + SEO, `/search` with
filters + map, agent profile `/a/[slug]`, lead capture (KVKK) → panel, analytics
dashboard, the premium redesign, and the **guided phone-capture flow** (`/capture`
→ quick-draft or pick listing → do/don't guide → native camera → upload with a
real progress bar → honest "Sıraya alındı" status). Uploading stores the video +
queues a job.

**NOT operational:** the video → splat conversion. The live DB has **0 jobs, 0
tours, 0 videos** — the pipeline has never executed once. An uploaded video's job
sits in `queued` forever because the GPU worker (`apps/worker`) is not running
anywhere. It is meant to run on the owner's local RTX 3060 (WSL2/Docker) and
still needs a one-time setup + a splat trainer installed (see
[`apps/worker/WORKER_SETUP.md`](apps/worker/WORKER_SETUP.md)). Also: the on-page
viewer is currently **orbit/turntable** (rotate around a point), not a walk-
through-the-rooms free-look experience.

## Hard rules (security & correctness — do not violate)

1. **Service-role key lives ONLY in `apps/worker`.** Never import it, reference
   it, or put it in `apps/web` or any client bundle. The web app uses the anon
   key (public) + the logged-in user's session.
2. **Never disable RLS.** It is enabled on every table. Writes require
   `agent_id = auth.uid()`; public read is limited to published properties + children.
3. **GPU / model training runs only in `apps/worker`** — never on Vercel.
4. **Panel queries on `properties` MUST filter `.eq("agent_id", user.id)`.** The
   `properties_select` RLS policy is `status='published' OR agent_id=auth.uid()`
   — it deliberately exposes *published* rows to serve the public site, so the
   panel must scope by owner or one agent sees another's listings. (tours / leads
   / analytics_events are already owner-only via RLS.) This bug was found + fixed
   once; don't reintroduce it. Regression tests live in `tests/rls.test.ts`.
5. **Use the EXACT table / column / route names from the PRD.** Don't invent
   schema or rename things. Don't present mock/placeholder data as real.
6. **Never commit secrets.** Only `.env.example` files are tracked; real `.env*`
   are gitignored. Verify before `git add -A`.

## Conventions

- **UI copy is Turkish. All code, identifiers, comments, commit messages: English.**
- **Zod schemas in `packages/schemas` are the single validation source** shared
  across client, server, and worker. Validate there, not ad hoc.
- **Design is tokenized.** Colors/spacing/motion come from CSS variables defined
  in `apps/web/app/globals.css` (`@theme` block — Tailwind v4, there is **no**
  `tailwind.config`). Use semantic classes (`bg-surface`, `text-ink`,
  `text-accent`, `bg-lime-100`…), never hardcoded hex. Current theme: **dark &
  premium** — charcoal base (`--color-base: #0c0d10`) + **gold accent**
  (`--color-accent: #d4af37`, so `--color-on-accent` is near-black `#1a160c`),
  off-white ink `#f4f2ea`. The `lime-*` scale is inverted by lightness (so
  `bg-lime-100 text-lime-700` = dark-gold chip + bright-gold text). **Space
  Grotesk** (display) + Inter (body), Framer Motion via the `motion` package
  (`motion/react`). shadcn semantic vars are `@theme inline` aliases of these
  tokens — do NOT move them to a plain `@theme` block (breaks per-agent
  brandTheme). Token *names* are stable, so changing values re-skins the whole
  app. The homepage `/` is a **direct-access redirect** (logged-in → /dashboard,
  else → /login) — there is no marketing landing; `/search` + `/p/[slug]` stay
  public for buyers.
- Motion helpers live in `apps/web/components/motion/*` and `apps/web/lib/motion.ts`
  (`Reveal`, `StaggerGroup`/`RevealItem`, `CountUp`, `MagneticButton`).
  Every wrapper guards `useReducedMotion()`.
  **Server Components can't pass function props to these Client Components** —
  pass serializable props only (this caused a real runtime error once).

## Monorepo layout

```
emlak-platform/            pnpm@9.15.9 + Turborepo · Node >=20 (.nvmrc=20)
├── apps/
│   ├── web/               Next.js 15 App Router (React 19, TS, Tailwind v4) → Vercel
│   │   ├── app/
│   │   │   ├── (auth)/    login, register, actions.ts (signIn/signUp/signOut)
│   │   │   ├── (panel)/   dashboard, properties, capture, analytics, settings, leads… (auth-gated)
│   │   │   ├── p/[slug]/  public property page (SEO, JSON-LD, lead form)
│   │   │   ├── a/[slug]/  public agent profile
│   │   │   ├── search/    public search (filters + map)
│   │   │   ├── embed/[slug]/  iframe tour widget (kept JS-light)
│   │   │   ├── api/       events, health, jobs, leads, uploads/sign
│   │   │   ├── globals.css   design tokens (@theme) — highest-leverage file
│   │   │   └── template.tsx  route enter-transitions (skips /embed)
│   │   ├── components/    ui/ (button,input,select,field…), panel/, public/, motion/
│   │   └── middleware.ts  refreshes the Supabase session, guards (panel)
│   └── worker/            splat pipeline orchestrator (Node/tsx) → local RTX 3060, NOT Vercel
│       ├── src/index.ts   poll loop: claim_job() → processJob → dead-letter on retries
│       ├── src/pipeline.ts ffmpeg → COLMAP → trainer → splat-transform → QA → upload
│       ├── src/gpu.ts     shells out to colmap / gsplat-train / splat-transform
│       ├── Dockerfile.gpu + WORKER_SETUP.md
│       └── .env           (gitignored) SERVICE_ROLE_KEY lives here only
└── packages/
    ├── db/                Supabase clients + generated types + SQL migrations
    │   ├── src/server.ts  createServerSupabase() — RLS as the logged-in user (panel/API)
    │   ├── src/public.ts  createPublicClient()   — anon, for public pages
    │   └── migrations/    0000…0012 (apply in order)
    ├── schemas/           Zod (propertyInput, leadInput, slugify…)
    ├── viewer/            PlayCanvas splat viewer (SplatViewer) used by tour-hero + embed
    └── ui/                shared bits (cn helper)
tests/                     vitest — RLS/isolation/security/flow, run against the LIVE DB
```

Import aliases: `@emlak/db`, `@emlak/db/server`, `@emlak/db/public`,
`@emlak/schemas`, `@emlak/ui/cn`, `@emlak/viewer`. Inside `apps/web`, `@/…` = `apps/web/`.

## Commands (run from repo root unless noted)

```bash
pnpm install                 # install all workspaces
pnpm dev                     # turbo dev (web on :3000; worker if configured)
pnpm build                   # turbo build — STOP `pnpm dev` first (it clobbers .next → 500s)
pnpm typecheck               # tsc --noEmit across workspaces
pnpm test                    # turbo test → vitest (needs tests/.env, see SETUP.md)
pnpm --filter @emlak/web build   # build just the web app
cd apps/worker && pnpm start     # run the worker poll loop (needs GPU + apps/worker/.env)
```

Tests hit the **live** Supabase and sign in as seeded agents
(`agent-a@test.emlak` / `agent-b@test.emlak`, password `test12345`). They only
need the two *public* values `SUPABASE_URL` + `SUPABASE_ANON_KEY` in `tests/.env`.

## Environment variables

Defined in `turbo.json` `globalEnv`. Copy `.env.example` → real files (gitignored):

| Var | Where | Secret? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | web | 🟢 public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | web | 🟢 public (ships to browser, RLS-protected) |
| `NEXT_PUBLIC_SITE_URL` | web | 🟢 public |
| `SUPABASE_URL` | worker | 🟢 public |
| `SUPABASE_SERVICE_ROLE_KEY` | worker | 🔴 **secret** — bypasses RLS |
| `SUPABASE_DB_URL` | worker | 🔴 **secret** — DB password |
| `RESEND_API_KEY` | worker/server | 🔴 secret (lead emails; not configured yet) |

## Database & migrations

- Postgres/Auth/Storage/RLS on Supabase, project ref **`nulcltqeicgxoszsqjcm`**
  (the ref/URL is public — it's in `apps/web/next.config.ts`).
- Migrations are plain SQL in `packages/db/migrations/`, numbered `0000…0012`,
  applied **in order**. Apply new ones via the Supabase MCP `apply_migration`,
  the Supabase SQL editor, or the Supabase CLI — then add a matching numbered
  file here so the repo stays in sync.
- Generated DB types back the typed clients; regenerate after schema changes
  (Supabase MCP `generate_typescript_types` or the CLI) into `packages/db`.
- Key tables: `agents`, `properties` (status `draft|published`), `property_media`,
  `tours` (`qa_status pass|review|fail`, `splat_url`), `jobs` (`state
  queued|extracting|reconstructing|training|optimizing|qa|ready|failed`), `leads`,
  `appointments`, `analytics_events`. Enums + RLS in `0001`/`0002`.
- **Auth (migration `0012`):** a trigger on `auth.users` auto-confirms new
  signups (no SMTP configured). `signUp` in `app/(auth)/actions.ts` also falls
  back to an immediate password sign-in, so register → dashboard works E2E. The
  canonical alternative is toggling Supabase Auth "Confirm email" OFF.

## The 3D-tour pipeline (how it's meant to flow)

1. Agent uploads a phone video in the panel → `POST /api/uploads/sign` → stored
   in the private `raw-videos` bucket (owner-prefixed) → `POST /api/jobs` creates
   a `jobs` row in `queued` (one active job per property, enforced by a unique index).
2. `apps/worker` polls `claim_job()` (atomic `FOR UPDATE SKIP LOCKED`), then runs
   `pipeline.ts`: ffmpeg frame extraction → COLMAP → a Gaussian-splat trainer →
   `splat-transform` → QA (currently a file-size gate) → uploads the `.sog` and
   writes a `tours` row with `qa_status`, flipping `properties.has_tour`.
3. Public page / embed render the splat via `packages/viewer` **only** when a
   `qa_status='pass'` tour exists; otherwise they show the cover photo (FR-4 fallback).
- `WORKER_MOCK=1` replaces GPU stages with sleeps and **deliberately fails QA**
  (never fabricates a tour). Real mode needs `colmap` + a trainer + `splat-transform`
  on PATH — none installed yet. See `apps/worker/WORKER_SETUP.md`.

## Deploying (Vercel)

- Project `emlak-platform` (id `prj_48pRuAkplKsTgCnah4fjRkNAtBQG`, team
  `team_hFiFtvnt2YBRR2WQBbY8D7bm`). **Root Directory = `apps/web`** (set via API,
  not a CLI flag). **Deploy from the repo root**, not from `apps/web`.
- **CLI-only** (not git-connected) — pushing to GitHub does NOT auto-deploy.
- Deploy: `vercel deploy --prod --archive=tgz --token=$VERCEL_TOKEN --yes`.
- **git-author block:** the CLI deploy is rejected unless the commit author is a
  Vercel team member. Workaround: temporarily hide `.git` (`mv .git .git.bak`),
  deploy with `--archive=tgz`, then restore `.git`. `vercel build` prebuilt path
  fails on Windows (symlink EPERM) — use cloud build and poll
  `GET https://api.vercel.com/v13/deployments/{url}?teamId=…` → `readyState`.
- **Real URL:** `https://emlak3b.vercel.app` (alias; the team-scoped
  `emlak-platform-mrkeles61s-projects.vercel.app` also works). After each deploy run
  `vercel alias set <deployment-url> emlak3b.vercel.app` so the alias tracks prod.
  ⚠️ The vanity `emlak-platform.vercel.app` is an **unrelated** project ("Portexa") —
  never use or share it.

## Gotchas / lessons

- Stop `pnpm dev` before `pnpm build` (concurrent `.next` writes → 500s).
- Panel `properties` reads need the explicit `agent_id` filter (rule #4 above).
- No client-side video size check — Supabase enforces 500MB/mime server-side, so
  bad files surface as a generic thrown error, not a friendly message.
- Live-progress on jobs relies on Supabase Realtime for the `jobs` table (enabled
  in `0008`).
- Older `@supabase/ssr`/`supabase-js` versions caused `never` type inference — keep
  the pinned versions.

## Where to look first

- Product intent & scope → [`docs/PRD.md`](docs/PRD.md)
- Run it locally → [`SETUP.md`](SETUP.md)
- Turn on real tours → [`apps/worker/WORKER_SETUP.md`](apps/worker/WORKER_SETUP.md)
- Design tokens → `apps/web/app/globals.css`
- Data model & policies → `packages/db/migrations/`
