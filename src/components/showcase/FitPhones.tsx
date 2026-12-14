"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInView } from "./useInView";

const screens = [
  { name: "Today", src: "/projects/fitai-dashboard.webp" },
  { name: "Workout", src: "/projects/fitai-workout.webp" },
  { name: "Meal check", src: "/projects/fitai-meal.webp" },
];
const places = ["is-front", "is-right", "is-left"];

/** Real FitAI Coach screens on three phones. Picking one brings it forward. */
export default function FitPhones() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, 0.4);
  const [front, setFront] = useState(0);
  const [picked, setPicked] = useState(false);

  // Takes turns by itself until the visitor picks a screen.
  useEffect(() => {
    if (!inView || picked) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(
      () => setFront((i) => (i + 1) % screens.length),
      4000
    );
    return () => clearInterval(timer);
  }, [inView, picked]);

  const pick = (i: number) => {
    setFront(i);
    setPicked(true);
  };

  return (
    <div ref={box}>
      <div className={`phones ${inView ? "is-open" : ""}`}>
        {screens.map(({ name, src }, i) => (
          <div
            key={name}
            onClick={() => pick(i)}
            className={`phone ${
              places[(i - front + screens.length) % screens.length]
            }`}
          >
            <Image
              src={src}
              alt={`FitAI Coach app, ${name} screen`}
              width={520}
              height={1125}
              unoptimized
              draggable={false}
            />
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-2">
        {screens.map(({ name }, i) => (
          <button
            key={name}
            onClick={() => pick(i)}
            aria-pressed={i === front}
            className={`min-h-[44px] rounded-md px-4 font-body text-sm transition-colors ${
              i === front
                ? "bg-cyan-neon/10 text-cyan-neon"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
