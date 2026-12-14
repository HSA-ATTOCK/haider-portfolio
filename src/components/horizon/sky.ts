import { THEME_EVENT, themeColor } from "../theme";

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const CITIES = 46;

/**
 * Draws the stars and a turning planet with city lights. The planet rises as
 * the footer scrolls into view; `--rise` (0 to 1) tells the rocket how far.
 * Returns a function that stops it.
 */
export function startSky(footer: HTMLElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stars = Array.from({ length: 170 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.7,
    size: rand(0.6, 1.9),
    phase: rand(0, 6),
  }));
  const lights = Array.from({ length: 640 }, () => {
    const city = Math.floor(rand(0, CITIES));
    return {
      angle: (city / CITIES) * Math.PI * 2 + rand(-0.028, 0.028),
      depth: Math.random() ** 1.6,
      size: rand(0.7, 2),
      tone: city % 3,
    };
  });

  let w = 0;
  let h = 0;
  let tones: string[] = [];
  let ground = "";
  let rise = still ? 1 : 0;
  let last = performance.now();
  let request = 0;

  const draw = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const time = still ? 0 : now / 1000;
    if (!still) {
      const seen = (window.innerHeight - footer.getBoundingClientRect().top) / h;
      const goal = Math.max(0, Math.min(1, (seen - 0.35) / 0.6));
      rise += (goal - rise) * (1 - Math.exp(-dt * 5));
    }
    footer.style.setProperty("--rise", rise.toFixed(4));

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#ffffff";
    for (const s of stars) {
      ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(time * 0.8 + s.phase));
      ctx.fillRect(s.x * w, s.y * h, s.size, s.size);
    }
    ctx.globalAlpha = 1;

    // The top of the planet, in step with .horizon-rocket in horizon.css
    const top = h * (0.62 + (1 - rise) * 0.3);
    const radius = Math.max(w * 1.1, 900);
    const cx = w / 2;
    const cy = top + radius;
    const disc = (r: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    };

    // Light spilling over the edge, then the dark side on top of it
    const air = ctx.createRadialGradient(cx, cy, radius - 2, cx, cy, radius + 90);
    air.addColorStop(0, tones[0]);
    air.addColorStop(0.04, `${tones[0]}99`);
    air.addColorStop(0.35, `${tones[1]}40`);
    air.addColorStop(1, `${tones[1]}00`);
    ctx.fillStyle = air;
    disc(radius + 90);
    ctx.fillStyle = ground;
    disc(radius - 2);
    const edge = ctx.createRadialGradient(cx, cy, radius - 44, cx, cy, radius - 2);
    edge.addColorStop(0, `${tones[1]}00`);
    edge.addColorStop(0.8, `${tones[1]}aa`);
    edge.addColorStop(1, tones[0]);
    ctx.fillStyle = edge;
    disc(radius - 2);

    for (const light of lights) {
      const a = light.angle + time * 0.012;
      const r = radius - 12 - light.depth * 190;
      const x = cx + Math.sin(a) * r;
      const y = cy - Math.cos(a) * r;
      if (y > h || x < 0 || x > w) continue;
      ctx.globalAlpha =
        (0.35 + 0.4 * Math.abs(Math.sin(time * 1.3 + light.angle * 90))) *
        (1 - light.depth * 0.5);
      ctx.fillStyle = tones[light.tone];
      ctx.beginPath();
      ctx.arc(x, y, light.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  const loop = (now: number) => {
    draw(now);
    request = requestAnimationFrame(loop);
  };
  const readColors = () => {
    tones = [themeColor("cyan"), themeColor("violet"), themeColor("magenta")];
    ground = themeColor("void");
    if (still && h) draw(performance.now());
  };
  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    w = footer.clientWidth;
    h = footer.clientHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(performance.now());
  };

  readColors();
  const sizes = new ResizeObserver(resize);
  sizes.observe(footer);
  // Only runs while the footer is on screen
  const visible = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(request);
    if (entry.isIntersecting && !still) {
      last = performance.now();
      request = requestAnimationFrame(loop);
    }
  });
  visible.observe(footer);
  window.addEventListener(THEME_EVENT, readColors);

  return () => {
    cancelAnimationFrame(request);
    sizes.disconnect();
    visible.disconnect();
    window.removeEventListener(THEME_EVENT, readColors);
  };
}
