"use client";

import { useEffect, useRef } from "react";
import { THEME_EVENT, themeColor } from "../theme";

const TAU = Math.PI * 2;

type Props = {
  className?: string;
  /** Wobbles faster and looks up while it thinks or answers. */
  busy?: boolean;
  /** Stops the animation while it can't be seen. */
  active?: boolean;
};

/** A drop of liquid in the theme colours. Its eyes follow the pointer. */
export default function Buddy({ className, busy = false, active = true }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const busyRef = useRef(busy);
  busyRef.current = busy;

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext("2d");
    if (!canvas || !g || !active) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let energy = 0;
    let pointer: { x: number; y: number } | null = null;
    let colors: string[] = [];

    const draw = (now: number) => {
      const t = still ? 1 : now / 1000;
      energy += ((busyRef.current ? 1 : 0) - energy) * 0.08;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      const R = Math.min(w, h) * 0.37;
      g.setTransform(ratio, 0, 0, ratio, (w / 2) * ratio, (h / 2) * ratio);
      g.clearRect(-w, -h, w * 2, h * 2);

      g.beginPath();
      for (let i = 0; i <= 60; i++) {
        const a = (i / 60) * TAU;
        const wobble = (0.05 + energy * 0.06) * Math.sin(a * 3 + t * 1.7 + energy * t * 3);
        const r = R * (1 + wobble + 0.045 * Math.sin(a * 2 - t * 2.1));
        g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      const fill = g.createLinearGradient(-R, -R, R, R);
      fill.addColorStop(0, colors[0]);
      fill.addColorStop(0.5, colors[1]);
      fill.addColorStop(1, colors[2]);
      g.shadowColor = colors[2];
      g.shadowBlur = R * 0.4;
      g.fillStyle = fill;
      g.fill();
      g.shadowBlur = 0;

      let x = 0;
      let y = 0;
      if (pointer) {
        const box = canvas.getBoundingClientRect();
        const dx = pointer.x - box.x - w / 2;
        const dy = pointer.y - box.y - h / 2;
        const far = Math.hypot(dx, dy) || 1;
        const look = Math.min(1, far / 120) * R * 0.22;
        x = (dx / far) * look;
        y = (dy / far) * look;
      }
      x += (Math.sin(t * 3) * R * 0.2 - x) * energy;
      y += (-R * 0.18 - y) * energy;
      const blink = !still && t % 4.2 < 0.14 ? 0.1 : 1;
      g.fillStyle = colors[3];
      for (const side of [-1, 1]) {
        g.beginPath();
        g.ellipse(x + side * R * 0.29, y, R * 0.12, R * 0.23 * blink, 0, 0, TAU);
        g.fill();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const readColors = () => {
      colors = (["cyan", "violet", "magenta", "void"] as const).map(themeColor);
      if (still) draw(0);
    };
    const onMove = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
    };
    readColors();
    if (!still) frame = requestAnimationFrame(draw);
    window.addEventListener(THEME_EVENT, readColors);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(THEME_EVENT, readColors);
      window.removeEventListener("pointermove", onMove);
    };
  }, [active]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
