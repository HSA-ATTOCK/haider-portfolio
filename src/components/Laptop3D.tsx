"use client";

import { useEffect, useRef } from "react";

type Segment = [text: string, tone: "key" | "text" | "plain"];

const code: Segment[] = [
  ["const ", "key"],
  ["developer = {\n", "plain"],
  ["  name", "key"],
  [": ", "plain"],
  ['"Haider Sajjad Azmat"', "text"],
  [",\n", "plain"],
  ["  role", "key"],
  [": ", "plain"],
  ['"AI & Automation Engineer | Full-Stack Developer"', "text"],
  [",\n", "plain"],
  ["  stack", "key"],
  [": [", "plain"],
  ['"React", "Next.js", "Node.js", "AI"', "text"],
  ["],\n", "plain"],
  ["  focus", "key"],
  [": [", "plain"],
  ['"Automation", "Artificial Intelligence"', "text"],
  ["],\n", "plain"],
  ["  available", "key"],
  [": true,\n};\n\n", "plain"],
  ["developer", "key"],
  [".build(", "plain"],
  ['"your idea"', "text"],
  [");", "plain"],
];
const total = code.reduce((sum, [text]) => sum + text.length, 0);
const tones = { key: "text-cyan-neon", text: "text-[color-mix(in_srgb,rgb(var(--c3))_55%,white)]", plain: "" };

const CLOSED = -90;
const OPEN = 12;
const LETTERS_PER_SECOND = 34;

/** A laptop that opens and closes with the scroll, typing its code once open. */
export default function Laptop3D() {
  const stage = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const spans = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0, y: 0 };
    let angle = still ? OPEN : CLOSED;
    let typed = still ? total : 0;
    let written = -1;
    let x = 0;
    let y = 0;
    let time = 0;
    let frame = 0;
    let last = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!still) time += dt;
      if (!still) {
        // Closed while the laptop is low on the screen, fully open near the top.
        const top = el.getBoundingClientRect().top / window.innerHeight;
        const progress = Math.max(0, Math.min(1, (0.5 - top) / 0.38));
        angle += (CLOSED + (OPEN - CLOSED) * progress - angle) * 0.14;
        if (angle > -15) typed = Math.min(total, typed + dt * LETTERS_PER_SECOND);
        else if (angle < -75) typed = 0; // types again next time it opens
      }
      x += (mouse.x - x) * 0.06;
      y += (mouse.y - y) * 0.06;

      const scale = Math.min(0.9, el.clientWidth / 600);
      if (body.current) {
        body.current.style.transform = `scale(${scale}) translateZ(-80px) rotateX(${-20 - y * 8}deg) rotateY(${-20 + x * 24 + Math.sin(time * 0.6) * 5}deg)`;
      }
      if (lid.current) lid.current.style.transform = `rotateX(${angle}deg)`;

      if (Math.floor(typed) !== written) {
        written = Math.floor(typed);
        let left = written;
        code.forEach(([text], i) => {
          const span = spans.current[i];
          if (span) span.textContent = text.slice(0, Math.max(0, left));
          left -= text.length;
        });
      }
      if (caret.current) caret.current.style.opacity = time % 1 < 0.6 ? "1" : "0";
      frame = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      mouse.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
      }
    );
    observer.observe(el);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={stage} className="laptop-stage">
      <p className="sr-only">{code.map(([text]) => text).join("")}</p>
      <div ref={body} aria-hidden className="laptop">
        <div className="laptop-base">
          <div className="laptop-keys" />
          <div className="laptop-pad" />
          <div className="laptop-edge" />
        </div>
        <div ref={lid} className="laptop-lid">
          <pre className="laptop-screen">
            {code.map(([, tone], i) => (
              <span
                key={i}
                ref={(el) => {
                  spans.current[i] = el;
                }}
                className={tones[tone]}
              />
            ))}
            <span ref={caret} className="text-cyan-neon">
              ▍
            </span>
          </pre>
          <div className="laptop-shell">HSA</div>
        </div>
      </div>
    </div>
  );
}
