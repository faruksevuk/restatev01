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

## Trainer choice (finalize together)

The pipeline shells out to a trainer via `apps/worker/src/gpu.ts`. For 6 GB:

- **Brush (recommended)** — Rust/wgpu splatter, runs comfortably on 6–8 GB, no
  CUDA-compile pain. Install the prebuilt binary, then either symlink it to
  `gsplat-train` or point `gpu.ts` at `brush` with its flags.
- **gsplat (nerfstudio)** — CUDA; on 6 GB use a low-VRAM config (downscale images
  ~1600px, cap Gaussians, reduce densification).

We wire the exact trainer CLI + 6 GB flags during the first hands-on run and do a
capture → tour together, then tune quality.

## 6 GB tips

- One property at a time; keep the walkthrough tidy (150–300 sharp frames).
- Downscale frames (~1600px) — `ffmpeg` already samples; add a scale filter if needed.
- Keep the laptop **plugged in and well-ventilated** (sustained GPU load ~30–60 min).
- If a scene OOMs: fewer frames / lower resolution / lower Gaussian cap.

## Rented pod later (optional)

Same image on a RunPod/Vast pod (RTX 4090 24 GB, ~$0.1–0.5/tour) for 24/7 /
higher quality: `docker run --gpus all --env-file .env emlak-worker`. Nothing else changes.
