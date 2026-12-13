import type * as THREE_NS from "three";
import { THEME_EVENT, themeColor, type Tone } from "../theme";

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

type Options = {
  /** Called if 3D is unavailable on this device. */
  onFail?: () => void;
};

type Stage = { visible: boolean; seen: number; stop: () => void };

// Browsers drop the oldest WebGL canvas when a page opens too many (phones
// allow about 8), so the scene that has been off screen longest makes room.
const MAX_STAGES = 6;
const stages = new Set<Stage>();
let library: Three | null = null;

function makeRoom() {
  const hidden = Array.from(stages)
    .filter((stage) => !stage.visible)
    .sort((a, b) => a.seen - b.seen);
  while (stages.size >= MAX_STAGES && hidden.length) hidden.shift()!.stop();
}

/**
 * Mounts a Three.js scene in `host`. Three.js is only downloaded when the host
 * gets close to the viewport, and frames are only drawn while it is on screen.
 * Scenes rebuild themselves when the theme changes and lower their resolution
 * on slow devices. With reduced motion, time stands still and only user input
 * moves the scene. Returns a cleanup function.
 */
export function mountStage(
  host: HTMLElement,
  create: (ctx: SceneContext) => Tick,
  { onFail }: Options = {}
): () => void {
  let disposed = false;
  let loading = false;
  let frame = 0;
  let last = 0;
  let time = 0;
  let sharpness = 1;
  let slow = 0;
  let render: ((delta: number) => void) | null = null;
  let setSharpness = () => {};
  let teardown = () => {};

  const still = prefersReducedMotion();
  const stage: Stage = {
    visible: false,
    seen: 0,
    stop: () => {
      cancelAnimationFrame(frame);
      stages.delete(stage);
      render = null;
      teardown();
      teardown = () => {};
    },
  };

  const loop = (now: number) => {
    if (!stage.visible || !render) return;
    const elapsed = now - last;
    const delta = Math.min(elapsed / 1000, 0.05);
    last = now;
    if (!still) time += delta;

    // Sustained low frame rate: trade sharpness for smoothness.
    slow = elapsed > 42 && elapsed < 400 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 30 && sharpness > 0.4) {
      slow = 0;
      sharpness *= 0.8;
      setSharpness();
    }
    render(delta);
    frame = requestAnimationFrame(loop);
  };

  const play = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  const build = (THREE: Three) => {
    makeRoom();
    const small = window.innerWidth < 768;
    const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true });
    stages.add(stage);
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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * sharpness);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    setSharpness = resize;
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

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

    resize();
    const tick = create({ THREE, scene, camera, pointer, small });
    render = (delta) => {
      tick(time, delta);
      renderer.render(scene, camera);
    };
  };

  const fail = (error: unknown) => {
    // No WebGL or a failed download: the section simply keeps its CSS background.
    console.warn("3D scene unavailable", error);
    stage.stop();
    onFail?.();
  };

  const start = async () => {
    if (loading) return;
    loading = true;
    try {
      library ??= await import("three");
      if (!disposed && stage.visible) {
        build(library);
        play();
      }
    } catch (error) {
      fail(error);
    } finally {
      loading = false;
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const now = entries[entries.length - 1].isIntersecting;
      if (now === stage.visible) return;
      stage.visible = now;
      stage.seen = performance.now();
      if (!now) cancelAnimationFrame(frame);
      else if (render) play();
      else start();
    },
    { rootMargin: "200px" }
  );
  observer.observe(host);

  // Runs inside the colour change, so the new scene has to be drawn at once.
  const onTheme = () => {
    if (!render || !library) return;
    stage.stop();
    if (!stage.visible) return;
    try {
      build(library);
      (render as ((delta: number) => void) | null)?.(0);
      play();
    } catch (error) {
      fail(error);
    }
  };
  window.addEventListener(THEME_EVENT, onTheme);

  return () => {
    disposed = true;
    stage.visible = false;
    observer.disconnect();
    window.removeEventListener(THEME_EVENT, onTheme);
    stage.stop();
  };
}

/** Site gradient through the three theme colours. `k` runs from 0 to 1. */
export function neon(THREE: Three, k: number) {
  const violet = new THREE.Color(themeColor("violet"));
  return k < 0.5
    ? new THREE.Color(themeColor("cyan")).lerp(violet, k * 2)
    : violet.lerp(new THREE.Color(themeColor("magenta")), k * 2 - 1);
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

/** The theme colours as shader uniforms named cyan, violet and magenta. */
export function themeUniforms(THREE: Three) {
  const uniform = (tone: Tone) => {
    // Shaders write straight to the screen, so skip the linear conversion.
    const color = new THREE.Color().setStyle(
      themeColor(tone),
      THREE.LinearSRGBColorSpace
    );
    return { value: new THREE.Vector3(color.r, color.g, color.b) };
  };
  return {
    cyan: uniform("cyan"),
    violet: uniform("violet"),
    magenta: uniform("magenta"),
  };
}
