"use client";

import { useEffect, useRef } from "react";
import { THEME_EVENT, themeColor } from "./theme";

const TONES = ["cyan", "violet", "magenta"] as const;
const LENGTH = 34;

/** Neon trail behind the mouse. Skipped on touch screens and reduced motion. */
export default function CursorTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const trail: [number, number][] = [];
    const sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let mouse: [number, number] | null = null;
    let frame = 0;
    let last = 0;
    let movedAt = 0;

    let colors: string[] = [];
    const readColors = () => {
      colors = TONES.map(themeColor);
    };
    readColors();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      g.clearRect(0, 0, canvas.width, canvas.height);

      if (mouse && now - movedAt < 120) trail.unshift([...mouse]);
      else trail.splice(-2); // the tail catches up once the mouse rests
      if (trail.length > LENGTH) trail.length = LENGTH;

      g.globalCompositeOperation = "lighter";
      g.lineCap = "round";
      colors.forEach((color, k) => {
        g.strokeStyle = color;
        for (let i = 1; i < trail.length; i++) {
          const fade = 1 - i / trail.length;
          const shift = (k - 1) * 6 * Math.sin(i * 0.35 + now / 200);
          g.beginPath();
          g.moveTo(trail[i - 1][0] + shift, trail[i - 1][1] + shift);
          g.lineTo(trail[i][0] + shift, trail[i][1] + shift);
          // A wide faint stroke under a thin bright one reads as glow and is
          // far cheaper than canvas shadows at full-screen size.
          g.globalAlpha = fade * 0.14;
          g.lineWidth = fade * 22;
          g.stroke();
          g.globalAlpha = fade * 0.85;
          g.lineWidth = fade * 6;
          g.stroke();
        }
      });

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt * 1.6;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        g.globalAlpha = s.life;
        g.fillStyle = colors[i % colors.length];
        g.fillRect(s.x, s.y, 2.5, 2.5);
      }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";

      // Sleep while there is nothing left to draw.
      frame = trail.length || sparks.length ? requestAnimationFrame(draw) : 0;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse = [e.clientX, e.clientY];
      movedAt = performance.now();
      if (sparks.length < 80) {
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 90,
          vy: (Math.random() - 0.5) * 90,
          life: 1,
        });
      }
      if (!frame) {
        last = movedAt;
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener(THEME_EVENT, readColors);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener(THEME_EVENT, readColors);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] h-full w-full"
    />
  );
}
