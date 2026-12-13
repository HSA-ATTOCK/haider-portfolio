import type * as THREE_NS from "three";

export type Three = typeof THREE_NS;

export type Pointer = { x: number; y: number };

export type SceneContext = {
  THREE: Three;
  scene: THREE_NS.Scene;
  camera: THREE_NS.PerspectiveCamera;
  pointer: Pointer;
  /** True on phones: scenes should use fewer points. */
  small: boolean;
};

type Tick = (time: number, delta: number) => void;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Mounts a Three.js scene in `host`. Three.js is only downloaded when the host
 * gets close to the viewport, and frames are only drawn while it is on screen.
 * With reduced motion, time stands still and only user input moves the scene.
 * Returns a cleanup function.
 */
export function mountStage(
  host: HTMLElement,
  create: (ctx: SceneContext) => Tick
): () => void {
  let disposed = false;
  let started = false;
  let visible = false;
  let frame = 0;
  let last = 0;
  let time = 0;
  let render: ((delta: number) => void) | null = null;
  let teardown = () => {};

  const still = prefersReducedMotion();

  const loop = (now: number) => {
    if (!visible || !render) return;
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!still) time += delta;
    render(delta);
    frame = requestAnimationFrame(loop);
  };

  const play = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const start = async () => {
    started = true;
    try {
      const THREE = await import("three");
      if (disposed) return;

      const small = window.innerWidth < 768;
      const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.domElement.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;display:block";
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
      const pointer: Pointer = { x: 0, y: 0 };

      const onMove = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      };
      window.addEventListener("pointermove", onMove, { passive: true });

      const resize = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      resize();

      const tick = create({ THREE, scene, camera, pointer, small });
      render = (delta) => {
        tick(time, delta);
        renderer.render(scene, camera);
      };

      teardown = () => {
        window.removeEventListener("pointermove", onMove);
        resizeObserver.disconnect();
        scene.traverse((o) => {
          const mesh = o as THREE_NS.Mesh;
          mesh.geometry?.dispose();
          const material = mesh.material as
            | (THREE_NS.Material & { map?: THREE_NS.Texture | null })
            | undefined;
          material?.map?.dispose();
          material?.dispose();
        });
        renderer.dispose();
        renderer.forceContextLoss();
        renderer.domElement.remove();
      };

      if (visible) play();
    } catch (error) {
      // No WebGL or a failed download: the section simply keeps its CSS background.
      console.warn("3D scene unavailable", error);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const now = entries[entries.length - 1].isIntersecting;
      if (now === visible) return;
      visible = now;
      if (!visible) cancelAnimationFrame(frame);
      else if (!started) start();
      else play();
    },
    { rootMargin: "200px" }
  );
  observer.observe(host);

  return () => {
    disposed = true;
    visible = false;
    observer.disconnect();
    cancelAnimationFrame(frame);
    teardown();
  };
}

/** Site gradient: cyan, violet, magenta. `k` runs from 0 to 1. */
export function neon(THREE: Three, k: number) {
  const violet = new THREE.Color("#8b5cf6");
  return k < 0.5
    ? new THREE.Color("#22e8f5").lerp(violet, k * 2)
    : violet.lerp(new THREE.Color("#ff2fd0"), k * 2 - 1);
}

/** Additive glowing dots for a geometry with per-point colours. */
export function glowPoints(
  THREE: Three,
  geometry: THREE_NS.BufferGeometry,
  size: number
) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.25, "#ffffffcc");
  gradient.addColorStop(1, "#ffffff00");
  g.fillStyle = gradient;
  g.fillRect(0, 0, 64, 64);
  return new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      size,
      map: new THREE.CanvasTexture(c),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
}

/** Evenly spread point `i` of `n` on a unit sphere. */
export function spherePoint(i: number, n: number): [number, number, number] {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(1 - y * y);
  const a = i * 2.399963;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}
