"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Button3D from "./Button3D";
import RevealOnScroll from "./RevealOnScroll";

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

const network = [
  { x: 20, ys: [24, 64, 104] },
  { x: 135, ys: [14, 48, 82, 116] },
  { x: 250, ys: [44, 84] },
];

const layers: { name: string; desc: string; color: string; art: ReactNode }[] = [
  {
    name: "Screen",
    desc: "The pages people see and use",
    color: "rgb(var(--c1))",
    art: (
      <div className="layer-screen">
        <i />
        <i />
        <i />
        <i />
      </div>
    ),
  },
  {
    name: "API",
    desc: "Connects the screen to everything behind it",
    color: "color-mix(in srgb, rgb(var(--c1)) 45%, rgb(var(--c2)))",
    art: (
      <div className="layer-api">
        {["Sign in", "Get orders", "Send message"].map((call) => (
          <span key={call}>
            {call} <b>OK</b>
          </span>
        ))}
      </div>
    ),
  },
  {
    name: "AI",
    desc: "Reads, decides and writes for you",
    color: "color-mix(in srgb, rgb(var(--c3)) 75%, white)",
    art: (
      <svg viewBox="0 0 270 128" fill="currentColor" stroke="currentColor">
        {network.flatMap(({ x, ys }, i) =>
          ys.flatMap((y) => [
            ...(network[i + 1]?.ys ?? []).map((to) => (
              <path
                key={`${x}-${y}-${to}`}
                d={`M${x} ${y}L${network[i + 1].x} ${to}`}
                opacity={0.4}
              />
            )),
            <circle key={`${x}-${y}`} cx={x} cy={y} r={7} />,
          ])
        )}
      </svg>
    ),
  },
  {
    name: "Database",
    desc: "Keeps every record safe and easy to find",
    color: "color-mix(in srgb, rgb(var(--c2)) 80%, white)",
    art: (
      <div className="layer-data">
        {Array.from({ length: 20 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
    ),
  },
];

/** One app that comes apart into the layers behind its screen. */
export default function AppLayers() {
  const stage = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const [apart, setApart] = useState(false);
  const target = useRef(0);

  useEffect(() => {
    target.current = apart ? 1 : 0;
  }, [apart]);

  useEffect(() => {
    const el = stage.current;
    const body = stack.current;
    if (!el || !body) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panels = Array.from(body.children) as HTMLElement[];
    const mouse = { x: 0, y: 0 };
    let k = 0;
    let x = 0;
    let y = 0;
    let time = 0;
    let last = 0;
    let frame = 0;
    let opened = false;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!still) time += dt;
      k += (target.current - k) * (still ? 1 : 0.06);
      x += (mouse.x - x) * 0.06;
      y += (mouse.y - y) * 0.06;
      const scale = Math.min(1.15, el.clientWidth / 480) * (1 - k * 0.14);
      body.style.transform = `scale(${scale}) rotateX(${8 + k * 50 - y * 8}deg) rotateZ(${-k * 38}deg) rotateY(${x * 12 * (1 - k * 0.6)}deg)`;
      panels.forEach((panel, i) => {
        const lift = (1.5 - i) * (6 + k * 84) + Math.sin(time * 1.4 + i) * 3 * k;
        panel.style.transform = `translateZ(${lift}px)`;
      });
      body.style.setProperty("--apart", String(k));
      frame = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1);
      mouse.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        cancelAnimationFrame(frame);
        if (entry.isIntersecting) {
          last = performance.now();
          frame = requestAnimationFrame(draw);
        }
        // Comes apart by itself the first time it is properly in view.
        if (!opened && entry.intersectionRatio >= 0.6) {
          opened = true;
          setApart(true);
        }
      },
      { threshold: [0, 0.6] }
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
    <div className="mt-28 grid items-center gap-10 lg:grid-cols-2">
      <RevealOnScroll className="text-center lg:text-left">
        <h3 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
          There is more behind the screen
        </h3>
        <p className="mx-auto mt-4 max-w-lg font-body leading-relaxed text-gray-400 lg:mx-0">
          I build the whole app, from the page your customers see to the data
          underneath it.
        </p>
        <dl className="mx-auto mb-10 mt-8 grid max-w-lg gap-4 text-left lg:mx-0">
          {layers.map(({ name, desc, color }) => (
            <div key={name} className="flex gap-4 font-body">
              <dt className="w-24 shrink-0 font-bold" style={{ color }}>
                {name}
              </dt>
              <dd className="text-gray-300">{desc}</dd>
            </div>
          ))}
        </dl>
        <Button3D onClick={() => setApart((open) => !open)}>
          {apart ? "Put it back together" : "Take it apart"}
        </Button3D>
      </RevealOnScroll>

      <div ref={stage} aria-hidden className="layers-stage">
        <div ref={stack} className="layers">
          {layers.map(({ name, color, art }) => (
            <div key={name} className="layer" style={{ "--tone": color } as CSSProperties}>
              {art}
              <strong>{name}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
