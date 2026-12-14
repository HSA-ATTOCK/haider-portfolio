import { useEffect, useRef, type RefObject } from "react";

/**
 * Moves `blob` behind `target`. The edge in front is quicker than the one
 * behind, so it stretches on the way like a drop of liquid.
 */
export function useLiquid(
  blob: RefObject<HTMLElement>,
  getTarget: () => HTMLElement | null | undefined,
  key: unknown,
) {
  const edges = useRef({ left: 0, right: 0, vl: 0, vr: 0, ready: false });
  const target = useRef(getTarget);
  target.current = getTarget;

  useEffect(() => {
    const el = blob.current;
    const to = target.current();
    if (!el || !to || !to.offsetWidth) return;
    const e = edges.current;
    const left = to.offsetLeft;
    const right = left + to.offsetWidth;
    const place = () => {
      el.style.transform = `translateX(${e.left}px)`;
      el.style.width = `${Math.max(24, e.right - e.left)}px`;
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!e.ready || still) {
      Object.assign(e, { left, right, vl: 0, vr: 0, ready: true });
      place();
      return;
    }

    const forward = left > e.left;
    const [kl, dl, kr, dr] = forward ? [130, 17, 340, 24] : [340, 24, 130, 17];
    let last = performance.now();
    let request = 0;
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.03) / 3;
      last = now;
      for (let i = 0; i < 3; i++) {
        e.vl += ((left - e.left) * kl - e.vl * dl) * dt;
        e.vr += ((right - e.right) * kr - e.vr * dr) * dt;
        e.left += e.vl * dt;
        e.right += e.vr * dt;
      }
      const moving =
        Math.abs(left - e.left) + Math.abs(right - e.right) > 0.2 ||
        Math.abs(e.vl) + Math.abs(e.vr) > 2;
      if (!moving) Object.assign(e, { left, right, vl: 0, vr: 0 });
      place();
      if (moving) request = requestAnimationFrame(step);
    };
    request = requestAnimationFrame(step);
    return () => cancelAnimationFrame(request);
  }, [blob, key]);
}
