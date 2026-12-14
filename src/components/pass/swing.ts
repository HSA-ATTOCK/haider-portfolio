const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Hangs `card` from a strap inside `stage`: it drops in, swings and can be
 * dragged. `text` is the copy beside it, or above it on narrow screens.
 * Returns a function that stops it.
 */
export function hangPass(
  stage: HTMLElement,
  text: HTMLElement,
  card: HTMLElement,
  strap: SVGSVGElement
) {
  const line = strap.querySelector("path")!;
  const fade = strap.querySelector("linearGradient")!;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Where the strap starts, and where the top of the card comes to rest.
  let hook = { x: 0, y: 0 };
  let restY = 0;
  let width = 0;
  const measure = () => {
    width = stage.clientWidth;
    const wide = width >= 1024;
    hook = wide
      ? { x: width * 0.7, y: 0 }
      : { x: width / 2, y: text.offsetTop + text.offsetHeight + 8 };
    restY = wide
      ? Math.max(120, (stage.clientHeight - card.offsetHeight) / 2 + 24)
      : hook.y + 90;
    fade.setAttribute("y1", String(hook.y));
    fade.setAttribute("y2", String(restY));
  };

  let x = 0;
  let y = 0;
  let vx = 0;
  let vy = 0;
  let tilt = 0;
  let vt = 0;
  let begun = false;
  let drag: { dx: number; dy: number; x: number; y: number } | null = null;
  let start = { x: 0, y: 0 };
  let dragged = false;

  const place = () => {
    card.style.transform = `translate(${x}px, ${y}px) rotate(${tilt}deg)`;
    card.style.visibility = "visible";
    const bendX = hook.x + (x - hook.x) * 0.25;
    const bendY = hook.y + (y - hook.y) * 0.55;
    line.setAttribute("d", `M${hook.x} ${hook.y} Q${bendX} ${bendY} ${x} ${y + 20}`);
  };

  const local = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = (e: PointerEvent) => {
    if (e.button) return;
    const p = local(e);
    drag = { dx: p.x - x, dy: p.y - y, x, y };
    start = { x: e.clientX, y: e.clientY };
    dragged = false;
  };
  const onMove = (e: PointerEvent) => {
    if (!drag) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) dragged = true;
    const p = local(e);
    drag.x = clamp(p.x - drag.dx, 0, width);
    drag.y = clamp(p.y - drag.dy, hook.y + 10, restY + 220);
  };
  const onUp = () => {
    drag = null;
  };
  // Letting go over a link after a drag must not open it.
  const onClick = (e: MouseEvent) => {
    if (dragged) e.preventDefault();
    dragged = false;
  };

  let request = 0;
  let last = 0;
  const loop = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05) / 4;
    last = now;
    for (let i = 0; i < 4; i++) {
      if (drag) {
        vx = (drag.x - x) * 14;
        vy = (drag.y - y) * 14;
      } else {
        vx += ((hook.x - x) * 22 - vx * 1.2) * dt;
        vy += ((restY - y) * 60 - vy * 5) * dt;
      }
      x += vx * dt;
      y += vy * dt;
      const lean = clamp(((hook.x - x) / (y - hook.y + 260)) * 38 - vx * 0.018, -36, 36);
      vt += ((lean - tilt) * 70 - vt * 5) * dt;
      tilt += vt * dt;
    }
    place();
    request = requestAnimationFrame(loop);
  };

  const settle = () => {
    measure();
    if (still) {
      x = hook.x;
      y = restY;
      place();
    }
  };
  settle();
  const resized = new ResizeObserver(settle);
  resized.observe(stage);
  resized.observe(text);

  const seen = new IntersectionObserver(
    ([e]) => {
      if (still) return;
      cancelAnimationFrame(request);
      if (!e.isIntersecting) return;
      // Drops in the first time a good part of the section is on screen.
      if (!begun && e.intersectionRatio < 0.35) return;
      if (!begun) {
        begun = true;
        x = hook.x + Math.min(190, width * 0.2);
        y = hook.y - card.offsetHeight - 60;
      }
      last = performance.now();
      request = requestAnimationFrame(loop);
    },
    { threshold: [0, 0.35] }
  );
  seen.observe(stage);
  if (!still) {
    card.addEventListener("pointerdown", onDown);
    card.addEventListener("click", onClick, true);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  return () => {
    cancelAnimationFrame(request);
    resized.disconnect();
    seen.disconnect();
    card.removeEventListener("pointerdown", onDown);
    card.removeEventListener("click", onClick, true);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
  };
}
