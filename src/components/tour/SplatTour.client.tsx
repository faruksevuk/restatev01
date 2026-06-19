"use client";

import { useEffect, useRef, useState } from "react";

// Branded 3DGS viewer. three.js + @sparkjsdev/spark are imported lazily here,
// so they only enter the bundle when a user opens the tour.
export function SplatTour({
  url,
  loadingLabel,
  errorLabel,
}: {
  url: string;
  loadingLabel: string;
  errorLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let renderer: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let controls: any;
    let onResize: (() => void) | undefined;

    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const THREE: any = await import("three");
        const { SparkRenderer, SplatMesh } = await import("@sparkjsdev/spark");
        const { OrbitControls } = await import(
          "three/examples/jsm/controls/OrbitControls.js"
        );
        const el = ref.current;
        if (cancelled || !el) return;

        const width = el.clientWidth || 640;
        const height = el.clientHeight || 360;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        camera.position.set(0, 0, 2.5);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        el.appendChild(renderer.domElement);

        const spark = new SparkRenderer({ renderer });
        scene.add(spark);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.8;

        const splat = new SplatMesh({ url });
        splat.rotation.x = Math.PI; // most splats are authored Y-down
        scene.add(splat);

        const animate = () => {
          controls.update();
          renderer.render(scene, camera);
          raf = requestAnimationFrame(animate);
        };
        raf = requestAnimationFrame(animate);

        onResize = () => {
          if (!ref.current) return;
          const w = ref.current.clientWidth;
          const h = ref.current.clientHeight;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };
        window.addEventListener("resize", onResize);

        if (!cancelled) setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (onResize) window.removeEventListener("resize", onResize);
      controls?.dispose?.();
      renderer?.dispose?.();
      renderer?.domElement?.remove();
    };
  }, [url]);

  return (
    <div className="relative h-full w-full">
      <div ref={ref} className="h-full w-full" />
      {status !== "ready" && (
        <div className="absolute inset-0 flex items-center justify-center text-sm text-muted">
          {status === "error" ? errorLabel : loadingLabel}
        </div>
      )}
    </div>
  );
}
