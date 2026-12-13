"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const CARD_WIDTH = 230;
const CARD_HEIGHT = 270;
const MIN_CARDS = 6; // short lists repeat so the ring always looks full
const SPIN = 9; // degrees per second
const REST = 3; // seconds without input before the ring revolves again
const EDGES = ["rgb(var(--c1))", "rgb(var(--c2))", "rgb(var(--c3))"];

const button =
  "min-h-[44px] rounded-md border border-[#34405a] bg-panel px-5 font-body text-base font-medium text-white transition-colors hover:border-cyan-neon";

type Props<T> = {
  items: T[];
  getKey: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  /** Shown under the ring for whichever item is in front. */
  renderDetails: (item: T) => ReactNode;
};

/** A revolving 3D ring of cards: drag it, use the buttons, or click a card. */
export default function ProjectRing<T>({
  items,
  getKey,
  renderCard,
  renderDetails,
}: Props<T>) {
  const n = items.length;
  const slots = n * Math.ceil(MIN_CARDS / n);
  const step = 360 / slots;
  const radius = (CARD_WIDTH + 105) / 2 / Math.tan(Math.PI / slots);

  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const target = useRef(0); // angle the ring is heading to
  const idle = useRef(REST); // seconds since the last input
  const hold = useRef(false); // true while the details are hovered or focused
  const moved = useRef(false);
  const [front, setFront] = useState(0);

  const slotAt = (angle: number) =>
    ((Math.round(-angle / step) % slots) + slots) % slots;

  const turnBy = (cards: number) => {
    target.current = (Math.round(target.current / step) - cards) * step;
    idle.current = 0;
  };

  const bringForward = (slot: number) => {
    let by = slot - slotAt(target.current);
    if (by > slots / 2) by -= slots;
    if (by < -slots / 2) by += slots;
    turnBy(by);
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = target.current;
    let frame = 0;
    let last = 0;
    let dragX: number | null = null;
    let travelled = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (dragX === null && !hold.current) {
        idle.current += dt;
        if (idle.current > REST && !still) target.current -= SPIN * dt;
      }
      angle += (target.current - angle) * 0.08;
      if (ring.current) {
        ring.current.style.transform = `translateZ(${-radius}px) rotateX(-7deg) rotateY(${angle}deg)`;
      }
      const slot = ((Math.round(-angle / step) % slots) + slots) % slots;
      setFront(slot % n); // React skips the update when nothing changed
      frame = requestAnimationFrame(draw);
    };

    const down = (e: PointerEvent) => {
      dragX = e.clientX;
      travelled = 0;
      moved.current = false;
    };
    const move = (e: PointerEvent) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      dragX = e.clientX;
      travelled += Math.abs(dx);
      if (travelled > 8) moved.current = true;
      target.current += dx * 0.35;
      idle.current = 0;
    };
    const up = () => {
      dragX = null;
    };

    const observer = new IntersectionObserver((entries) => {
      cancelAnimationFrame(frame);
      if (entries[entries.length - 1].isIntersecting) {
        last = performance.now();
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
  }, [n, slots, step, radius]);

  return (
    <div role="group" aria-roledescription="carousel" aria-label="Projects">
      <div
        ref={stage}
        aria-hidden
        className="relative h-[400px] cursor-grab touch-pan-y select-none [perspective:1100px] active:cursor-grabbing"
      >
        <div
          ref={ring}
          className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]"
          style={{
            transform: `translateZ(${-radius}px) rotateX(-7deg) rotateY(0deg)`,
          }}
        >
          {Array.from({ length: slots }, (_, slot) => {
            const edge = EDGES[slot % EDGES.length];
            return (
              <div
                key={slot}
                onClick={() => {
                  if (!moved.current) bringForward(slot);
                }}
                className="absolute flex flex-col justify-end border p-[22px]"
                style={{
                  width: CARD_WIDTH,
                  height: CARD_HEIGHT,
                  left: -CARD_WIDTH / 2,
                  top: -CARD_HEIGHT / 2,
                  borderColor: edge,
                  boxShadow: `0 0 34px ${edge}40`,
                  background: "linear-gradient(160deg, #16223d, #080c17)",
                  transform: `rotateY(${slot * step}deg) translateZ(${radius}px)`,
                }}
              >
                {renderCard(items[slot % n])}
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button className={button} onClick={() => turnBy(-1)}>
          Previous
        </button>
        <button className={button} onClick={() => turnBy(1)}>
          Next
        </button>
      </div>

      {/* Every item shares one grid cell, so the height never jumps. The ring
          waits while this is in use, so links don't change under the cursor. */}
      <div
        className="mx-auto mt-8 grid max-w-2xl"
        onMouseEnter={() => (hold.current = true)}
        onMouseLeave={() => (hold.current = false)}
        onFocus={() => (hold.current = true)}
        onBlur={() => (hold.current = false)}
      >
        {items.map((item, i) => (
          <div
            key={getKey(item)}
            className={`transition-opacity duration-300 [grid-area:1/1] ${
              i === front ? "opacity-100" : "invisible opacity-0"
            }`}
          >
            {renderDetails(item)}
          </div>
        ))}
      </div>
    </div>
  );
}
