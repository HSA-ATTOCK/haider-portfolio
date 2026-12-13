"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion, spherePoint } from "./three/stage";

const colors = ["rgb(var(--c1))", "#f2f6ff", "color-mix(in srgb, rgb(var(--c3)) 55%, white)"];

type Props = {
  skills: string[];
  /** Skills to light up. Null lights all of them. */
  highlighted: string[] | null;
};

/** Skills on a sphere. Drag to spin; the chosen category stays bright. */
export default function SkillGlobe({ skills, highlighted }: Props) {
  const host = useRef<HTMLUListElement>(null);
  const lit = useRef(highlighted);

  useEffect(() => {
    lit.current = highlighted;
  }, [highlighted]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const items = Array.from(el.children) as HTMLElement[];
    const points = items.map((_, i) => spherePoint(i, items.length));
    const idle = prefersReducedMotion() ? 0 : 1;
    let vx = 0.004 * idle;
    let vy = 0.0015 * idle;
    let drag: { x: number; y: number } | null = null;
    let frame = 0;

    const down = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      vx = (e.clientX - drag.x) * 0.005;
      vy = (e.clientY - drag.y) * 0.005;
      drag = { x: e.clientX, y: e.clientY };
    };
    const up = () => {
      drag = null;
    };

    const draw = () => {
      vx += (0.004 * idle - vx) * 0.03;
      vy += (0.0015 * idle - vy) * 0.03;
      const a = Math.cos(vx);
      const b = Math.sin(vx);
      const c = Math.cos(vy);
      const d = Math.sin(vy);
      const ry = el.clientHeight * 0.4;
      const rx = Math.min(el.clientWidth * 0.36, ry * 1.5);

      points.forEach((p, i) => {
        const x = p[0] * a + p[2] * b;
        const z = p[2] * a - p[0] * b;
        p[0] = x;
        p[2] = z * c + p[1] * d;
        p[1] = p[1] * c - z * d;
        const on = !lit.current || lit.current.includes(skills[i]);
        const scale = 1.7 / (1.9 - p[2] * 0.7);
        const style = items[i].style;
        style.transform = `translate(-50%,-50%) translate(${p[0] * rx}px,${p[1] * ry}px) scale(${scale})`;
        style.opacity = String(on ? 0.45 + (p[2] + 1) * 0.275 : 0.12);
        style.zIndex = String(Math.round(p[2] * 50) + 50);
      });
      frame = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[entries.length - 1].isIntersecting) {
        frame = requestAnimationFrame(draw);
      }
    });
    observer.observe(el);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [skills]);

  return (
    <ul
      ref={host}
      className="relative isolate mx-auto h-[380px] w-full max-w-3xl cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[460px]"
    >
      {skills.map((skill, i) => (
        <li
          key={skill}
          style={{ color: colors[i % colors.length] }}
          className="absolute left-1/2 top-1/2 whitespace-nowrap font-body text-base font-bold will-change-transform sm:text-xl"
        >
          {skill}
        </li>
      ))}
    </ul>
  );
}
