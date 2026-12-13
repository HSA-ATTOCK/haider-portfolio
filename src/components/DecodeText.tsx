"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "<>/\\{}[]#%&01XZ+=";
const STEP = 0.045; // seconds per tick
const HOLD = 2.2; // seconds each phrase stays readable

/** Cycles through phrases, unscrambling each one into place. */
export default function DecodeText({ phrases }: { phrases: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let index = 0;
    let shown = 0; // letters already settled
    let held = 0;

    const timer = setInterval(() => {
      const phrase = phrases[index];
      if (shown >= phrase.length) {
        el.textContent = phrase;
        held += STEP;
        if (held > HOLD) {
          index = (index + 1) % phrases.length;
          shown = -4;
          held = 0;
        }
        return;
      }
      shown += 0.75;
      el.textContent = Array.from(phrase)
        .slice(0, Math.max(0, Math.ceil(shown + 4)))
        .map((c, i) =>
          i < shown || c === " "
            ? c
            : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
        )
        .join("");
    }, STEP * 1000);

    return () => clearInterval(timer);
  }, [phrases]);

  return (
    <>
      <span className="sr-only">{phrases.join(", ")}</span>
      <span
        ref={ref}
        aria-hidden
        className="[text-shadow:-1.5px_0_rgba(255,47,208,0.6),1.5px_0_rgba(34,232,245,0.4)]"
      >
        {phrases[0]}
      </span>
    </>
  );
}
