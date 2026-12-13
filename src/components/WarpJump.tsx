"use client";

import { useEffect, useRef } from "react";
import { jumpTo } from "./scrollControl";
import { themeColor } from "./theme";

const DURATION = 1.75; // seconds
const ARRIVE = 0.85; // when the page behind switches to the new section
const DEPTH = 60;

const ease = (v: number) => v * v * (3 - 2 * v);
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Menu links marked `data-warp` travel through hyperspace to their section. */
export default function WarpJump() {
  const root = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current;
    const label = title.current;
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    if (!el || !label || !canvas || !g) return;
    let frame = 0;
    let running = false;

    const fly = (target: HTMLElement, name: string) => {
      running = true;
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      const focal = Math.max(w, h) * 0.6;
      const colors = ["#ffffff", themeColor("cyan"), themeColor("violet"), themeColor("magenta")];
      const stars = Array.from({ length: w < 768 ? 380 : 800 }, (_, i) => {
        const a = Math.random() * Math.PI * 2;
        const r = 1 + Math.random() * 18;
        return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: Math.random() * DEPTH, c: i % 4 };
      });
      label.textContent = name;
      el.style.display = "block";
      let time = 0;
      let last = performance.now();
      let arrived = false;

      const draw = (now: number) => {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        time += dt;
        const speed = Math.sin(Math.PI * clamp(time / DURATION));
        el.style.opacity = String(
          ease(clamp(time / 0.3)) * (1 - ease(clamp((time - 1.25) / 0.5)))
        );

        if (!arrived && time >= ARRIVE) {
          arrived = true;
          jumpTo(target);
        }
        const shown = clamp((time - ARRIVE + 0.1) / 0.45);
        const leaving = clamp((time - 1.35) / 0.4);
        label.style.opacity = String(shown * (1 - leaving));
        label.style.transform = `scale(${0.15 + 0.85 * (1 - Math.pow(1 - shown, 3)) + leaving * leaving * 3})`;

        g.clearRect(0, 0, w, h);
        g.globalCompositeOperation = "lighter";
        g.lineCap = "round";
        const turn = speed * 0.35;
        const cos = Math.cos(turn);
        const sin = Math.sin(turn);
        const tail = 0.1 + speed * 9;
        colors.forEach((color, c) => {
          g.strokeStyle = color;
          g.lineWidth = c ? 1.8 : 1.2;
          g.beginPath();
          for (const s of stars) {
            if (s.c !== c) continue;
            s.z -= (4 + speed * 85) * dt;
            if (s.z < 0.4) s.z += DEPTH;
            const x = s.x * cos - s.y * sin;
            const y = s.x * sin + s.y * cos;
            const near = focal / s.z;
            const far = focal / (s.z + tail);
            g.moveTo(w / 2 + x * near, h / 2 + y * near);
            g.lineTo(w / 2 + x * far, h / 2 + y * far);
          }
          g.stroke();
        });

        if (time < DURATION) {
          frame = requestAnimationFrame(draw);
        } else {
          running = false;
          el.style.display = "none";
        }
      };
      frame = requestAnimationFrame(draw);
    };

    const onClick = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-warp]");
      const target = link && document.querySelector<HTMLElement>(link.hash);
      if (!link || !target) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault(); // also tells the smooth scroller to leave this one
      if (!running) fly(target, link.textContent ?? "");
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      className="fixed inset-0 z-[90] hidden bg-void opacity-0"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div
        ref={title}
        className="absolute inset-0 flex items-center justify-center font-display text-5xl font-bold text-white sm:text-7xl"
      />
    </div>
  );
}
