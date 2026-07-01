"use client";

import { useEffect, useRef } from "react";

/**
 * Gaussian-splat viewer (FR-5): PlayCanvas engine + gsplat, touch/drag orbit.
 * Loads a .sog/.ply splat from `src`. On any load/GPU error it calls `onError`
 * so the host can show the photo fallback (FR-4). Streamed/LOD splats stay
 * within the mobile size budget (enforced by the worker's optimize stage).
 */
export function SplatViewer({
  src,
  onReady,
  onError,
  className,
}: {
  src: string;
  onReady?: () => void;
  onError?: () => void;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let destroyed = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let app: any = null;

    (async () => {
      try {
        const pc = await import("playcanvas");
        const canvas = canvasRef.current;
        if (!canvas || destroyed) return;

        app = new pc.Application(canvas, {
          mouse: new pc.Mouse(canvas),
          touch: new pc.TouchDevice(canvas),
          graphicsDeviceOptions: { antialias: false, alpha: false },
        });
        app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
        app.setCanvasResolution(pc.RESOLUTION_AUTO);

        const camera = new pc.Entity("camera");
        camera.addComponent("camera", {
          clearColor: new pc.Color(0.09, 0.09, 0.1),
          fov: 60,
        });
        app.root.addChild(camera);

        // Orbit state
        let yaw = 0.3;
        let pitch = -0.15;
        let dist = 4;
        const target = new pc.Vec3(0, 0, 0);
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const applyCamera = () => {
          const cp = pitch;
          const x = dist * Math.cos(cp) * Math.sin(yaw);
          const y = dist * Math.sin(cp);
          const z = dist * Math.cos(cp) * Math.cos(yaw);
          camera.setPosition(target.x + x, target.y + y, target.z + z);
          camera.lookAt(target);
        };
        applyCamera();

        const onDown = (e: PointerEvent) => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
        };
        const onUp = () => (dragging = false);
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          yaw -= (e.clientX - lastX) * 0.005;
          pitch = Math.max(-1.4, Math.min(1.4, pitch + (e.clientY - lastY) * 0.005));
          lastX = e.clientX;
          lastY = e.clientY;
          applyCamera();
        };
        const onWheel = (e: WheelEvent) => {
          e.preventDefault();
          dist = Math.max(0.8, Math.min(20, dist + e.deltaY * 0.002));
          applyCamera();
        };
        canvas.addEventListener("pointerdown", onDown);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointermove", onMove);
        canvas.addEventListener("wheel", onWheel, { passive: false });

        const asset = new pc.Asset("splat", "gsplat", { url: src });
        asset.on("error", () => onError?.());
        asset.on("load", () => {
          if (destroyed) return;
          const entity = new pc.Entity("splat");
          entity.addComponent("gsplat", { asset });
          app.root.addChild(entity);
          onReady?.();
        });
        app.assets.add(asset);
        app.assets.load(asset);

        app.start();

        app._cleanupOrbit = () => {
          canvas.removeEventListener("pointerdown", onDown);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointermove", onMove);
          canvas.removeEventListener("wheel", onWheel);
        };
      } catch {
        onError?.();
      }
    })();

    return () => {
      destroyed = true;
      try {
        app?._cleanupOrbit?.();
        app?.destroy?.();
      } catch {
        /* ignore teardown races */
      }
    };
  }, [src, onReady, onError]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: "100%", height: "100%", display: "block", touchAction: "none" }}
    />
  );
}
