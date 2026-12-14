import { THEME_EVENT, themeColor } from "../theme";

/** What each agent is doing: 0 resting, 1 working, 2 finished. */
export type AgentState = 0 | 1 | 2;

const DOTS = 320;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

const sphere = Array.from({ length: DOTS }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / DOTS;
  const r = Math.sqrt(1 - y * y);
  return { x: Math.cos(i * GOLDEN) * r, y, z: Math.sin(i * GOLDEN) * r };
});

/**
 * Turns the agents around a glowing core on two tilted rings, and draws beams
 * to the ones at work. The agents fly in from outside as the stage scrolls
 * into view. Returns a function that stops it.
 */
export function startOrbit(
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  items: HTMLElement[],
  states: { current: AgentState[] }
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let w = 0;
  let h = 0;
  let colors = { c1: "", c2: "", c3: "" };
  let spin = 0.4;
  let gathered = still ? 1 : 0;
  let tilt = 0;
  let wantTilt = 0;
  let last = performance.now();
  let request = 0;

  const readColors = () => {
    colors = {
      c1: themeColor("cyan"),
      c2: themeColor("violet"),
      c3: themeColor("magenta"),
    };
  };
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = stage.clientWidth;
    h = stage.clientHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };
  const onMove = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * 2 - 1;
    wantTilt = Math.max(-1, Math.min(1, y));
  };

  const draw = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!still) spin += dt * 0.09;
    tilt += (wantTilt - tilt) * 0.05;
    if (!still) {
      const top = stage.getBoundingClientRect().top / window.innerHeight;
      const goal = Math.max(0, Math.min(1, (0.8 - top) / 0.55));
      gathered += (goal - gathered) * (1 - Math.exp(-dt * 6));
    }
    const time = still ? 0 : now / 1000;

    const small = w < 640;
    const cx = w / 2;
    const cy = h / 2;
    const core = small ? 44 : w < 800 ? 58 : 70;
    const outer = {
      x: small ? w / 2 - 26 : Math.min(w / 2 - 70, 520),
      y: (small ? h / 2 - 34 : h / 2 - 66) * (1 - tilt * 0.1),
    };
    const rings = [
      { x: outer.x * (small ? 0.62 : 0.56), y: outer.y * 0.58, way: -1.35 },
      { x: outer.x, y: outer.y, way: 1 },
    ];

    ctx.clearRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, core * 3.2);
    glow.addColorStop(0, `${colors.c2}66`);
    glow.addColorStop(1, `${colors.c2}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1;
    rings.forEach((ring, i) => {
      ctx.strokeStyle = `${i ? colors.c3 : colors.c1}40`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, ring.x, ring.y, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    const perRing = Math.ceil(items.length / 2);
    items.forEach((item, i) => {
      const ring = rings[i % 2];
      const angle =
        (Math.floor(i / 2) / perRing) * Math.PI * 2 + spin * ring.way + (i % 2) * 0.4;
      // Each agent spirals in a little after the one before it.
      const k = Math.max(0, Math.min(1, gathered * 1.6 - (i / items.length) * 0.6));
      const away = (1 - k) ** 2;
      const from = angle - away * 2.2;
      const x = cx + Math.cos(from) * (ring.x + away * w * 0.8);
      const y = cy + Math.sin(from) * (ring.y + away * h * 0.8);
      const near = (Math.sin(angle) + 1) / 2;
      const state = states.current[i];
      const scale = state === 1 ? 1.16 : 0.74 + near * 0.3;
      item.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      item.style.opacity = String((state ? 1 : 0.5 + near * 0.5) * k);
      item.style.zIndex = String(state ? 30 : Math.round(near * 20));
      if (!state || k < 1) return;

      // Beam from the core, with sparks running along it while at work.
      const dx = x - cx;
      const dy = y - cy;
      const length = Math.hypot(dx, dy) || 1;
      const fromX = cx + (dx / length) * core;
      const fromY = cy + (dy / length) * core;
      const beam = ctx.createLinearGradient(fromX, fromY, x, y);
      beam.addColorStop(0, colors.c3);
      beam.addColorStop(1, colors.c1);
      ctx.strokeStyle = beam;
      ctx.globalAlpha = state === 1 ? 0.95 : 0.35;
      ctx.lineWidth = state === 1 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      if (state === 1) {
        ctx.fillStyle = "#ffffff";
        for (let s = 0; s < 4; s++) {
          const k = (time * 0.9 + s / 4) % 1;
          ctx.beginPath();
          ctx.arc(fromX + (x - fromX) * k, fromY + (y - fromY) * k, 3, 0, 7);
          ctx.fill();
        }
      }
    });

    // The core: a turning ball of dots that swells while agents work.
    const busy = states.current.includes(1);
    const size = core * (1 + Math.sin(time * (busy ? 5 : 1.6)) * (busy ? 0.05 : 0.02));
    const turn = time * 0.5;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    sphere.forEach((p, i) => {
      const px = p.x * cos - p.z * sin;
      const pz = p.x * sin + p.z * cos;
      const front = (pz + 1) / 2;
      ctx.globalAlpha = 0.15 + front * 0.6;
      ctx.fillStyle = i % 3 ? (i % 3 === 1 ? colors.c1 : colors.c2) : colors.c3;
      ctx.beginPath();
      ctx.arc(cx + px * size, cy + p.y * size, 0.8 + front * 1.2, 0, 7);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    request = requestAnimationFrame(draw);
  };

  readColors();
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(stage);
  const seen = new IntersectionObserver((entries) => {
    cancelAnimationFrame(request);
    if (entries[entries.length - 1].isIntersecting) {
      last = performance.now();
      request = requestAnimationFrame(draw);
    }
  });
  seen.observe(stage);
  window.addEventListener(THEME_EVENT, readColors);
  stage.addEventListener("pointermove", onMove);

  return () => {
    cancelAnimationFrame(request);
    sizes.disconnect();
    seen.disconnect();
    window.removeEventListener(THEME_EVENT, readColors);
    stage.removeEventListener("pointermove", onMove);
  };
}
