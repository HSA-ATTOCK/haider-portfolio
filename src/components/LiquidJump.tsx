"use client";

import { useEffect, useRef } from "react";
import { jumpTo } from "./scrollControl";
import { themeColor } from "./theme";

// Seconds from the click
const WAVE = 0.56; // how long the wave takes to cover or leave the screen
const ARRIVE = 0.6; // the page behind switches to the new section
const LEAVE = 0.7;
const END = LEAVE + WAVE;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const inOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2);
const out = (v: number) => 1 - (1 - v) ** 3;

/**
 * Links marked `data-jump` travel to their section under a wave of liquid,
 * like the one that opens the site. It flows up when going down the page and
 * down when going up. The attribute's value, or else the link's own text, is
 * the name shown on the way.
 */
export default function LiquidJump() {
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

    const flow = (target: HTMLElement, name: string) => {
      running = true;
      const up = target.getBoundingClientRect().top < -1;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      // Upside down when going up the page
      g.setTransform(ratio, 0, 0, up ? -ratio : ratio, 0, up ? h * ratio : 0);

      const colors = (["magenta", "violet", "cyan", "void"] as const).map(themeColor);
      const letters = Array.from(name, (letter) => {
        const span = document.createElement("span");
        span.textContent = letter;
        span.className = "inline-block whitespace-pre opacity-0";
        return span;
      });
      label.replaceChildren(...letters);
      el.style.display = "block";

      let time = 0;
      let last = performance.now();
      let arrived = false;

      const paint = (k: number, leaving: boolean) => {
        g.clearRect(0, 0, w, h);
        colors.forEach((color, i) => {
          const order = leaving ? 3 - i : i;
          const at = inOut(clamp(k * 1.14 - order * 0.045));
          const y = h * (1.25 - at * 1.5);
          const bend = Math.sin(Math.PI * at) * h * 0.16;
          const far = leaving ? -5 : h + 5;
          g.fillStyle = color;
          g.beginPath();
          g.moveTo(0, far);
          for (let n = 0; n <= 40; n++) {
            const u = n / 40;
            const swell =
              Math.sin(u * Math.PI * 2.2 + 0.5) * 0.7 + Math.sin(u * Math.PI * 4.1) * 0.22;
            g.lineTo(u * w, y + bend * swell);
          }
          g.lineTo(w, far);
          g.fill();
        });
      };

      const draw = (now: number) => {
        // A slow frame, such as the jump itself, pauses the wave instead of
        // making it skip.
        time += Math.min((now - last) / 1000, 0.05);
        last = now;
        const leaving = time >= LEAVE;
        paint(clamp(leaving ? (time - LEAVE) / WAVE : time / WAVE), leaving);

        letters.forEach((letter, i) => {
          const come = out(clamp((time - 0.33 - i * 0.018) / 0.28));
          const go = clamp((time - LEAVE - i * 0.012) / 0.2) ** 2;
          const y = (1 - come) * 90 - go * 90;
          letter.style.opacity = String(come * (1 - go));
          letter.style.transform = `translateY(${up ? -y : y}%) rotate(${(1 - come) * 8}deg)`;
        });

        if (!arrived && time >= ARRIVE) {
          arrived = true;
          jumpTo(target);
        }
        if (time < END) {
          frame = requestAnimationFrame(draw);
        } else {
          running = false;
          el.style.display = "none";
        }
      };
      frame = requestAnimationFrame(draw);
    };

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return; // the rocket is still taking off
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-jump]");
      const target = link && document.querySelector<HTMLElement>(link.hash);
      if (!link || !target) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault(); // also tells the smooth scroller to leave this one
      const given = link.dataset.jump;
      const name = given && given !== "true" ? given : link.textContent;
      if (!running) flow(target, name ?? "");
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="fixed inset-0 z-[90] hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div
        ref={title}
        className="absolute inset-0 flex items-center justify-center overflow-hidden font-display text-[clamp(2.75rem,10vw,9rem)] font-bold leading-none text-white"
      />
    </div>
  );
}
