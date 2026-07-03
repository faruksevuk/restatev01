"use client";

import { useEffect, useRef } from "react";

/**
 * Gaussian-splat viewer built on the PlayCanvas engine's `gsplat` component
 * (ported from the emlak-platform viewer). The engine is imported lazily so it
 * only enters the bundle when a tour is actually opened. Loads a .ply /
 * compressed-.ply / .sog splat from `src`; on any load or GPU error it calls
 * `onError` so the host can fall back to a photo. Mouse/touch drag orbits,
 * wheel/pinch zooms, and the camera auto-frames the splat's bounds on load.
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
          clearColor: new pc.Color(0.07, 0.075, 0.08),
          fov: 55,
        });
        app.root.addChild(camera);

        // Orbit state (spherical around a target).
        let yaw = 0.5;
        let pitch = -0.12;
        let dist = 4;
        const target = new pc.Vec3(0, 0, 0);
        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        let idle = 0; // seconds since last user interaction

        const applyCamera = () => {
          const x = dist * Math.cos(pitch) * Math.sin(yaw);
          const y = dist * Math.sin(pitch);
          const z = dist * Math.cos(pitch) * Math.cos(yaw);
          camera.setPosition(target.x + x, target.y + y, target.z + z);
          camera.lookAt(target);
        };
        applyCamera();

        const onDown = (e: PointerEvent) => {
          dragging = true;
          idle = 0;
          lastX = e.clientX;
          lastY = e.clientY;
        };
        const onUp = () => {
          dragging = false;
        };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          idle = 0;
          yaw -= (e.clientX - lastX) * 0.005;
          pitch = Math.max(-1.4, Math.min(1.4, pitch + (e.clientY - lastY) * 0.005));
          lastX = e.clientX;
          lastY = e.clientY;
          applyCamera();
        };
        const onWheel = (e: WheelEvent) => {
          e.preventDefault();
          idle = 0;
          dist = Math.max(0.6, Math.min(30, dist + e.deltaY * 0.0025 * dist));
          applyCamera();
        };
        canvas.addEventListener("pointerdown", onDown);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointermove", onMove);
        canvas.addEventListener("wheel", onWheel, { passive: false });

        // Gentle idle auto-rotate until the visitor takes over.
        app.on("update", (dt: number) => {
          if (dragging) return;
          idle += dt;
          if (idle > 1.2) {
            yaw -= dt * 0.16;
            applyCamera();
          }
        });

        const asset = new pc.Asset("splat", "gsplat", { url: src });
        asset.on("error", () => onError?.());
        asset.on("load", () => {
          if (destroyed) return;
          const entity = new pc.Entity("splat");
          entity.addComponent("gsplat", { asset });
          app.root.addChild(entity);
          // Frame the camera on the splat's bounds when we can read them.
          try {
            const aabb = entity.gsplat?.instance?.meshInstance?.aabb;
            if (aabb && aabb.halfExtents.length() > 0.01) {
              target.copy(aabb.center);
              dist = Math.max(1.2, aabb.halfExtents.length() * 2.4);
            }
          } catch {
            /* keep default framing */
          }
          applyCamera();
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
