"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { titleEffects } from "./titleEffects";

type Props = {
  /** Words between stars are shown in the site's colours: "About *Me*" */
  children: string;
  effect: keyof typeof titleEffects;
  className?: string;
};

/** A section's heading, with its own way of arriving. */
export default function SectionTitle({
  children,
  effect,
  className = "text-4xl font-bold leading-tight sm:text-5xl",
}: Props) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = title.current!;
    const find = (selector: string) =>
      Array.from(el.querySelectorAll<HTMLElement>(selector));
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      titleEffects[effect]({
        title: el,
        inner: find(".title-inner")[0],
        words: find(".title-word"),
        letters: find(".title-letter"),
        mark: find(".title-mark")[0],
      });
    });
    return () => media.revert();
  }, [effect]);

  const words = children.split("*").flatMap((part, i) => {
    const list = part.trim().split(" ").filter(Boolean);
    const total = list.join("").length;
    let place = 0;
    return list.map((word) => ({
      word,
      // Where each letter sits in the gradient, from 0 to 100%.
      places: Array.from(word, () =>
        i % 2 ? (place++ / Math.max(1, total - 1)) * 100 : null,
      ),
      total,
    }));
  });

  return (
    <h2 ref={title} className={`relative font-display text-white ${className}`}>
      <span className="sr-only">{children.replace(/\*/g, "")}</span>
      <span aria-hidden className="relative inline-block">
        <span className="title-inner inline-block">
          {words.map(({ word, places, total }, w) => (
            <span key={w}>
              <span className="title-word inline-block whitespace-nowrap">
                {Array.from(word, (letter, i) => (
                  <span
                    key={i}
                    className={`title-letter -mb-[0.2em] inline-block pb-[0.2em] ${
                      places[i] === null ? "" : "text-gradient"
                    }`}
                    style={
                      places[i] === null
                        ? undefined
                        : {
                            backgroundSize: `${total * 100}% 100%`,
                            backgroundPosition: `${places[i]}% 0`,
                          }
                    }
                  >
                    {letter}
                  </span>
                ))}
              </span>{" "}
            </span>
          ))}
        </span>
        <span className="title-mark pointer-events-none absolute inset-y-0 w-1 rounded bg-cyan-neon opacity-0 shadow-glow-cyan" />
      </span>
    </h2>
  );
}
