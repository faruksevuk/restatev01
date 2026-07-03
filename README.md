# emlak-platform
**Live:** https://emlak3b.vercel.app
(⚠️ `emlak-platform.vercel.app` is an unrelated project — don't use it.)

Real estate 3D property platform. **Core theme: turn a phone video into a walkable, photoreal 3D tour** of a property — generated automatically server-side — wrapped in a professional, SEO-ready listing page an agent can share or embed anywhere.

> Single source of truth: [`docs/PRD.md`](docs/PRD.md) (v2).
>
> **New here?** → [`SETUP.md`](SETUP.md) to run it locally · [`CLAUDE.md`](CLAUDE.md)
> for the full architecture + conventions (also read by AI agents).
>
> **Status:** the website (auth, listings, public pages, search, leads,
> analytics) is live and working; the automatic **video → 3D-tour** generation is
> built but not yet running (needs a one-time GPU-worker setup). See "Current
> state" in [`CLAUDE.md`](CLAUDE.md).

## Monorepo layout (PRD §07)

```
emlak-platform/
├── apps/
│   ├── web/      Next.js 15 (public pages + agent panel + embed)  → Vercel
│   └── worker/   splat pipeline (Node orchestrator + GPU runner)  → local GPU (RTX 3060; RunPod later)
└── packages/
    ├── db/       Supabase schema, migrations, generated types
    ├── schemas/  Zod (shared client + server + worker)
    ├── viewer/   splat viewer wrapper (page + iframe embed)
    └── ui/       shared React components
```

## Stack (settled — PRD §07)

| Layer      | Choice                                                        |
| ---------- | ------------------------------------------------------------ |
| Monorepo   | pnpm + Turborepo                                             |
| Web/UI     | Next.js 15 App Router, TypeScript, Tailwind, shadcn/ui       |
| Forms      | React Hook Form + Zod                                        |
| Data/Auth  | Supabase (Postgres / Auth / Storage / RLS / Realtime)       |
| Hosting    | Vercel (web) · local/self-hosted GPU (worker; RunPod later) |
| 3D viewer  | PlayCanvas + SuperSplat, iframe-embeddable                  |
| Pipeline   | ffmpeg → COLMAP → gsplat/Brush → splat-transform            |

## Security boundary

- The **service-role key lives only in `apps/worker`** — never in `apps/web` or any client bundle.
- **RLS is enforced on every table.** Writes require `agent_id = auth.uid()`; public read is limited to published properties + children.
- GPU / training runs only in `apps/worker` — never on Vercel.

## Getting started

```bash
pnpm install
pnpm dev               # web at http://localhost:3000
```

Env files are per-app and git-ignored — see [`SETUP.md`](SETUP.md) for exactly
which values go where (web needs only public keys; the service-role secret lives
only in `apps/worker`).

## Conventions

- **UI copy: Turkish.** All code, identifiers, and comments: English.
- Shared Zod schemas in `packages/schemas` are the single validation source across client, server, and worker.

## Build order (PRD §14)

- **M0** — Skeleton: monorepo, Supabase, env, empty deploy.
- **M1** — Core: auth + schema + RLS + panel shell + empty `/p/[slug]`.
- **M2** — Listing & public page + SEO + lead + KVKK + events.
- **M3** — Tour: capture + worker + orchestration + QA gate + fallback + viewer + embed.
- **M4** — Hardening: rate limits, error states, retries, privacy page.
- Then P1 catalog (search, agent profile, analytics dashboard).
