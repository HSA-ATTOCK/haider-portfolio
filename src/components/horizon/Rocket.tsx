"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import "./rocket.css";

const TAKEOFF = 750; // ms before the page itself starts to move

/**
 * A link to the top of the page. The rocket takes off first; then the link's
 * own jump happens. `className` gives the place and size.
 */
export default function Rocket({ className }: { className: string }) {
  const link = useRef<HTMLAnchorElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const tookOff = useRef(false);
  const [flying, setFlying] = useState(false);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const onClick = (e: MouseEvent) => {
    if (tookOff.current) {
      tookOff.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (flying) return;
    setFlying(true);
    timers.current.push(
      setTimeout(() => {
        tookOff.current = true;
        link.current?.click();
      }, TAKEOFF),
      setTimeout(() => setFlying(false), 3200)
    );
  };

  return (
    <a
      ref={link}
      href="#home"
      data-jump="Home"
      title="Back to top"
      onClick={onClick}
      className={`rocket ${className} ${flying ? "is-flying" : ""}`}
    >
      <svg viewBox="0 0 60 80" aria-hidden>
        <path className="rocket-flame" d="M22 58h16c0 10-5 14-8 22-3-8-8-12-8-22z" />
        <path className="rocket-fins" d="M18 38 8 54v8l12-6zM42 38l10 16v8l-12-6z" />
        <path fill="#ffffff" d="M30 2c11 9 14 24 12 38l-4 18H22l-4-18C16 26 19 11 30 2z" />
        <circle className="rocket-window" cx="30" cy="28" r="6.5" />
      </svg>
      <span>Back to top</span>
    </a>
  );
}
