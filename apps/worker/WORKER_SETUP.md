# GPU worker setup — first real 3D tour

This turns an uploaded capture video into a real Gaussian-splat tour on **your
own GPU** (RTX 3060 Laptop, 6 GB). Same steps work on a rented pod later — zero
code change.

> **Safety recap:** the worker only makes **outbound** HTTPS calls to Supabase.
> Nothing (not Vercel, not the internet) connects *in* to your machine. No ports,
> no exposure. You can stop it any time; queued jobs just wait.

## What runs where

```
Agent uploads video ──▶ Supabase (job = queued)
                              ▲  │  (worker polls: "any jobs?")
                              │  ▼
   Your laptop:  worker ◀─────┘  claims job → ffmpeg → COLMAP → Brush → splat-transform
                    │
                    └──▶ uploads .sog + tours row ──▶ public page shows the tour
```

## One-time setup (Windows + WSL2, ~30–45 min)

1. **WSL2 + Ubuntu** — in PowerShell (admin): `wsl --install -d Ubuntu-22.04`, reboot.
2. **Docker Desktop** — install, enable **Settings → Resources → WSL integration**,
   and **Settings → General → Use the WSL 2 based engine**.
3. **NVIDIA GPU in WSL** — your Windows driver (610.47) already supports CUDA-on-WSL.
   Verify inside Ubuntu: `nvidia-smi` should list the RTX 3060.
4. **NVIDIA Container Toolkit** (lets Docker use the GPU) — inside Ubuntu:
   ```bash
   distribution=$(. /etc/os-release; echo $ID$VERSION_ID)
   curl -s -L https://nvidia.github.io/libnvidia-container/gpgkey | sudo gpg --dearmor -o /usr/share/keyrings/nvidia-container-toolkit-keyring.gpg
   curl -s -L https://nvidia.github.io/libnvidia-container/$distribution/libnvidia-container.list | \
     sed 's#deb https://#deb [signed-by=/usr/share/keyrings/nvidia-container-toolkit-keyring.gpg] https://#g' | \
     sudo tee /etc/apt/sources.list.d/nvidia-container-toolkit.list
   sudo apt-get update && sudo apt-get install -y nvidia-container-toolkit
   sudo nvidia-ctk runtime configure --runtime=docker
   ```

## Build & run the worker

From the repo root (inside WSL, in the project folder):

```bash
# Build the CUDA worker image
docker build -f apps/worker/Dockerfile.gpu -t emlak-worker .

# Run it — pass the worker secrets (apps/worker/.env), give it the GPU
docker run --gpus all --env-file apps/worker/.env --shm-size=8g emlak-worker
```

The worker prints `[worker] up · mode=GPU`, then claims any queued job and drives
`extracting → reconstructing → training → optimizing → qa → ready`, uploading the
splat and flipping `has_tour` on QA pass. Watch progress live in the panel.

## Trainer (Brush, already wired)

`apps/worker/src/gpu.ts` now calls **`brush`** by default and the pipeline links
the extracted frames into the COLMAP dataset (`<recon>/images`) for it. You just
need a `brush` binary on PATH (baked via `--build-arg BRUSH_URL=…`, or on the
host for Plan B). Flags are env-overridable so we match `brush --help` on the
first run without editing code:

| Env | Default | Meaning |
|---|---|---|
| `TRAINER_BIN` | `brush` | trainer executable |
| `TRAIN_STEPS` | `18000` | optimization steps (lower = faster/rougher) |
| `TRAIN_MAX_RES` | `1600` | max image edge (lower if VRAM tight) |

First run together: confirm the exact `brush` flag names, do a capture → tour,
then tune quality. gsplat (nerfstudio, CUDA) is the low-VRAM alternative — set
`TRAINER_BIN` + its flags.

## If the container can't see the GPU (Vulkan gate + Plan B)

Brush uses **Vulkan (wgpu)**, and Vulkan inside WSL2 Docker is sometimes flaky
even with the NVIDIA toolkit. Gate it before a long run:

```bash
docker run --gpus all --rm emlak-worker sh -c "vulkaninfo | head" || echo "no Vulkan in container"
```

If Vulkan isn't available in the container, use **Plan B — run the worker
natively on Windows** (often the fastest path to the first tour; `gpu.ts` just
`spawn`s binaries, so the host doesn't matter):

1. Install on Windows and put on PATH: **ffmpeg**, a **COLMAP** Windows CUDA
   build, a **Brush** Windows release, and `npm i -g @playcanvas/splat-transform`.
2. Create `apps/worker/.env` (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY).
3. `cd apps/worker && pnpm start` → `[worker] up · mode=GPU`.

Docker remains the path for a rented pod later.

## 6 GB tips

- One property at a time; keep the walkthrough tidy (150–300 sharp frames).
- Downscale frames (~1600px) — `ffmpeg` already samples; add a scale filter if needed.
- Keep the laptop **plugged in and well-ventilated** (sustained GPU load ~30–60 min).
- If a scene OOMs: fewer frames / lower resolution / lower Gaussian cap.

## Rented pod later (optional)

Same image on a RunPod/Vast pod (RTX 4090 24 GB, ~$0.1–0.5/tour) for 24/7 /
higher quality: `docker run --gpus all --env-file .env emlak-worker`. Nothing else changes.
