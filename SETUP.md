# SETUP — running emlak-platform locally

New here? This gets you from a fresh clone to a running dev server. For the full
mental model of the codebase, read [`CLAUDE.md`](CLAUDE.md); for the product spec,
[`docs/PRD.md`](docs/PRD.md).

> **Access note.** Cloning the repo gives you all the code but **no credentials** —
> the repo contains zero secrets. To work fully you also need (a) the env values
> below and (b) to be invited to the Supabase project and (for deploys) the Vercel
> team. Those invitations are separate from GitHub. Ask the project owner.

---

## 1. Prerequisites

- **Node ≥ 20** (`.nvmrc` pins 20 — `nvm use` if you have nvm)
- **pnpm 9** — `corepack enable && corepack prepare pnpm@9.15.9 --activate`
- Git

The GPU worker (real 3D-tour generation) additionally needs an NVIDIA GPU +
WSL2/Docker — that's optional and covered separately in
[`apps/worker/WORKER_SETUP.md`](apps/worker/WORKER_SETUP.md). You do **not** need
it to run the website.

## 2. Install

```bash
git clone https://github.com/mrkeles61/emlak-platform.git
cd emlak-platform
pnpm install
```

## 3. Environment variables

Real `.env*` files are gitignored — you create them locally from the examples.
Only `.env.example` files are committed (placeholders only).

### a) Web app — `apps/web/.env.local` (all values are public / safe)

```bash
NEXT_PUBLIC_SUPABASE_URL="https://<project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon-publishable-key>"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

Get these from **Supabase → Project → Settings → API** (URL + `anon` key). The
anon key is safe to hold — it ships to the browser and is protected by RLS.

### b) Tests — `tests/.env` (also public values)

```bash
SUPABASE_URL="https://<project-ref>.supabase.co"
SUPABASE_ANON_KEY="<anon-publishable-key>"
```

(See `tests/.env.example`.) Tests sign in as seeded agents; no secrets needed.

### c) Worker — `apps/worker/.env` (**contains secrets — only if running the GPU pipeline**)

```bash
SUPABASE_URL="https://<project-ref>.supabase.co"
SUPABASE_SERVICE_ROLE_KEY="<service-role-secret>"   # 🔴 bypasses RLS — protect
SUPABASE_DB_URL="postgresql://postgres:<pw>@db.<ref>.supabase.co:5432/postgres"  # 🔴
WORKER_MOCK="1"   # 1 = simulate stages (never produces a real tour); 0 = real GPU pipeline
```

The service-role key and DB URL are the only real secrets in the project. Get
them from the Supabase dashboard yourself once you've been added to the project —
don't accept them pasted in plaintext chat.

## 4. Run

```bash
pnpm dev          # web at http://localhost:3000
```

Log in with a seeded agent to see the panel: `agent-a@test.emlak` / `test12345`.
Or register a new account — signup is auto-confirmed and drops you straight into
the dashboard.

## 5. Verify your setup

```bash
pnpm typecheck    # must be clean
pnpm test         # 20 vitest tests, run against the live DB — must be green
```

If tests fail with a missing-env error, re-check `tests/.env`.

## 6. Build & deploy (maintainers)

```bash
# Stop `pnpm dev` first — it locks .next and a concurrent build causes 500s.
pnpm build
```

Deploying to Vercel has two non-obvious quirks (root dir = `apps/web`, and a
git-author block worked around by hiding `.git` during a `--archive=tgz` deploy).
The full procedure is in [`CLAUDE.md`](CLAUDE.md#deploying-vercel). Deploys are
**CLI-only** — pushing to GitHub does not deploy anything.

## 7. Turning on real 3D tours (optional, needs a GPU)

The pipeline is built but has never run — see the "Current state" section in
[`CLAUDE.md`](CLAUDE.md). To produce a first real tour, follow
[`apps/worker/WORKER_SETUP.md`](apps/worker/WORKER_SETUP.md): set up WSL2 + Docker
+ NVIDIA toolkit, install a splat trainer (Brush is recommended for 6GB VRAM),
then run the worker so it claims queued jobs.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `pnpm` not found | `corepack enable` |
| Dev server 500s after a build | you ran `pnpm build` while `pnpm dev` was live — restart dev |
| Tests error on missing env | create `tests/.env` (step 3b) |
| Uploaded a video, tour never appears | expected — the GPU worker isn't running (step 7) |
| Panel shows another agent's listings | a `properties` query is missing `.eq("agent_id", user.id)` — see CLAUDE.md rule #4 |
