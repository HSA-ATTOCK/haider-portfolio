"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const entrances = {
  // Lies back, then stands up
  rise: { rotateX: 38, y: 140, scale: 0.84 },
  // Swings in like a door
  swing: { rotateY: -42, x: 160, scale: 0.88 },
};

/** A project's panel. It moves into place as the visitor scrolls to it. */
export function Panel({
  entrance,
  children,
}: {
  entrance: keyof typeof entrances;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);

  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        panel.current,
        { ...entrances[entrance], opacity: 0, transformPerspective: 1300 },
        {
          rotateX: 0,
          rotateY: 0,
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: frame.current,
            start: "top 95%",
            end: "top 25%",
            scrub: 0.4,
          },
        }
      );
    });
    return () => media.revert();
  }, [entrance]);

  return (
    <div ref={frame}>
      <article ref={panel} className="project-panel">
        {children}
      </article>
    </div>
  );
}

/** Extra detail that stays folded away until the visitor asks for it. */
export function More({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="more">
      <button aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? "Show less" : label} <ChevronDown size={20} />
      </button>
      <div
        id={id}
        className={`more-fold ${open ? "is-open" : ""}`}
        // The sections below have moved, so their scroll animations must too.
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && e.propertyName === "grid-template-rows")
            ScrollTrigger.refresh();
        }}
      >
        <div>{children}</div>
      </div>
    </div>
  );
}
