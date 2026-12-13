"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { openIntro } from "./introSignal";

type Spot = [x: number, y: number];

// The letters of the logo as strokes on a grid, 100 units high.
const H = 0;
const S = 140;
const A = 280;
const strokes: Spot[][] = [
  [[H, 0], [H, 100]],
  [[H, 50], [H + 100, 50]],
  [[H + 100, 0], [H + 100, 100]],
  [[S + 100, 0], [S, 0], [S, 50], [S + 100, 50], [S + 100, 100], [S, 100]],
  [[A, 100], [A, 0], [A + 100, 0], [A + 100, 100]],
  [[A, 50], [A + 100, 50]],
];
const drops = strokes.flat();
const DOT: Spot = [420, 100];
const CENTER: Spot = [210, 50];
const THICKNESS = 19;

/** A curtain with a liquid lower edge. `p` runs from 0 (closed) to 1 (open). */
const curtain = (p: number) => {
  const y = 100 - p * 135;
  const b = Math.sin(Math.PI * Math.min(1, p)) * 26;
  return `M0 -5H100V${y}C82 ${y + b} 68 ${y - b * 0.7} 50 ${y + b * 0.35}S20 ${y - b} 0 ${y + b * 0.5}Z`;
};

/**
 * Opening animation: one drop splits, the drops melt into the HSA logo, and
 * the logo flies to its place in the menu while the curtain lifts.
 * Any click, key or scroll speeds it up.
 */
export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<SVGSVGElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = root.current;
    const svg = logo.current;
    if (!el || !svg) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      openIntro();
      setDone(true);
      return;
    }

    const menuLogo = document.querySelector("[data-logo]");
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ onComplete: () => setDone(true) });

      // One drop appears
      tl.to(".intro-dot", { attr: { r: 20 }, duration: 0.45, ease: "back.out(2.5)" }, 0.1);

      // It splits, and every drop pulls away to a corner of a letter
      tl.to(
        ".intro-drop",
        {
          attr: {
            cx: (i: number) => drops[i][0],
            cy: (i: number) => drops[i][1],
            r: 15,
          },
          duration: 0.75,
          ease: "back.out(1.5)",
          stagger: { amount: 0.3, from: "center" },
        },
        0.5
      );
      tl.to(
        ".intro-dot",
        { attr: { cx: DOT[0], cy: DOT[1], r: 12 }, duration: 0.9, ease: "back.out(1.4)" },
        0.6
      );

      // The drops melt together into the letters
      tl.set(".intro-stroke", { opacity: 1 }, 1.2);
      tl.to(
        ".intro-stroke",
        { strokeDashoffset: 0, duration: 0.6, stagger: 0.05, ease: "power2.inOut" },
        1.2
      );
      tl.to(
        ".intro-drop",
        { attr: { r: THICKNESS / 2 }, duration: 0.5, ease: "power2.inOut" },
        1.5
      );

      // The logo moves into the menu while the curtain lifts
      tl.call(openIntro, [], 2.35);
      tl.to(
        svg,
        {
          x: () => landing(svg).x,
          y: () => landing(svg).y,
          scale: () => landing(svg).scale,
          duration: 0.95,
          ease: "power3.inOut",
        },
        2.2
      );
      tl.to(".intro-color", { stopColor: "#ffffff", duration: 0.6 }, 2.5);
      const lift = (selector: string, at: number) => {
        const state = { p: 0 };
        const path = el.querySelector(selector);
        tl.to(
          state,
          {
            p: 1,
            duration: 1,
            ease: "power2.inOut",
            onUpdate: () => path?.setAttribute("d", curtain(state.p)),
          },
          at
        );
      };
      lift(".intro-front", 2.2);
      lift(".intro-back", 2.36);
      // The menu logo takes over once the big one has landed on it
      tl.set(menuLogo, { opacity: 0 }, 0);
      tl.to(menuLogo, { opacity: 1, duration: 0.2 }, 3.15);
      tl.to(svg, { opacity: 0, duration: 0.2 }, 3.2);

      const hurry = () => tl.timeScale(4);
      const events = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
      events.forEach((name) => window.addEventListener(name, hurry, { passive: true }));
      return () => events.forEach((name) => window.removeEventListener(name, hurry));
    }, el);

    return () => ctx.revert();
  }, []);

  if (done) return null;

  return (
    <div ref={root} aria-hidden className="intro fixed inset-0 z-[100]">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="intro-neon">
            <stop offset="0" style={{ stopColor: "rgb(var(--c1))" }} />
            <stop offset="0.5" style={{ stopColor: "rgb(var(--c2))" }} />
            <stop offset="1" style={{ stopColor: "rgb(var(--c3))" }} />
          </linearGradient>
        </defs>
        <path className="intro-back" d={curtain(0)} fill="url(#intro-neon)" />
        <path className="intro-front" d={curtain(0)} style={{ fill: "rgb(var(--void))" }} />
      </svg>

      <svg
        ref={logo}
        viewBox="-40 -40 500 180"
        className="absolute left-1/2 top-1/2 -ml-[min(36vw,230px)] -mt-[min(12.96vw,82.8px)] w-[min(72vw,460px)] overflow-visible"
      >
        <defs>
          <linearGradient
            id="intro-letters"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="400"
            y2="60"
          >
            <stop className="intro-color" offset="0" style={{ stopColor: "rgb(var(--c1))" }} />
            <stop className="intro-color" offset="0.5" style={{ stopColor: "rgb(var(--c2))" }} />
            <stop className="intro-color" offset="1" style={{ stopColor: "rgb(var(--c3))" }} />
          </linearGradient>
          {/* Blur, then sharpen: neighbouring shapes melt into each other. */}
          <filter
            id="intro-melt"
            filterUnits="userSpaceOnUse"
            x="-60"
            y="-60"
            width="540"
            height="220"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="6" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
          </filter>
        </defs>
        <g filter="url(#intro-melt)">
          <g fill="none" stroke="url(#intro-letters)" strokeWidth={THICKNESS}>
            {strokes.map((points, i) => (
              <path
                key={i}
                className="intro-stroke"
                d={`M${points.map((p) => p.join(" ")).join("L")}`}
                pathLength={1}
                strokeDasharray="1 1"
                strokeLinejoin="round"
                style={{ strokeDashoffset: 1, opacity: 0 }}
              />
            ))}
          </g>
          {drops.map((_, i) => (
            <circle
              key={i}
              className="intro-drop"
              cx={CENTER[0]}
              cy={CENTER[1]}
              r={0}
              fill="url(#intro-letters)"
            />
          ))}
          <circle
            className="intro-dot"
            cx={CENTER[0]}
            cy={CENTER[1]}
            r={0}
            style={{ fill: "rgb(var(--c1))" }}
          />
        </g>
      </svg>
    </div>
  );
}

/** Where the big logo has to go to sit exactly on the one in the menu. */
function landing(svg: SVGSVGElement) {
  const target = document.querySelector("[data-logo]")?.getBoundingClientRect();
  const width = svg.clientWidth || svg.getBoundingClientRect().width;
  if (!target) return { x: 0, y: 0, scale: 0.2 };
  // Letter spacing adds an empty gap after the dot (a tenth of the text size),
  // and the letters and dot cover 441 of the drawing's 500 units.
  const right = target.right - 2;
  const scale = (right - target.left) / ((width * 441) / 500);
  return {
    x: (target.left + right) / 2 - document.documentElement.clientWidth / 2,
    y: target.top + target.height / 2 - window.innerHeight / 2,
    scale,
  };
}
