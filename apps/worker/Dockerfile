# emlak-platform splat worker.
#
# M0: a plain Node image that boots the orchestrator and checks Supabase.
# M3 swaps this base for a CUDA image and installs the GPU pipeline
# (ffmpeg, COLMAP/GLOMAP, gsplat/Brush, splat-transform). GPU only — never Vercel.
FROM node:20-slim

# System deps the M3 pipeline will need (ffmpeg first; COLMAP added in M3).
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN corepack enable

WORKDIR /app

# Copy workspace manifests first for layer caching.
COPY pnpm-workspace.yaml package.json ./
COPY packages/db/package.json ./packages/db/package.json
COPY apps/worker/package.json ./apps/worker/package.json

RUN pnpm install --filter @emlak/worker... --frozen-lockfile || pnpm install --filter @emlak/worker...

# Copy sources.
COPY packages/db ./packages/db
COPY apps/worker ./apps/worker

WORKDIR /app/apps/worker
CMD ["pnpm", "start"]
