"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  tone?: "cyan" | "violet" | "magenta";
  /** Renders a link instead of a button. */
  href?: string;
  className?: string;
} & Pick<ButtonHTMLAttributes<HTMLButtonElement>, "type" | "disabled" | "onClick">;

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** Raised button that tilts toward a nearby mouse and presses in when clicked. */
export default function Button3D({
  children,
  tone = "cyan",
  href,
  className = "",
  type = "button",
  disabled,
  onClick,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - r.left - r.width / 2;
      const dy = e.clientY - r.top - r.height / 2;
      const near = Math.hypot(dx, dy) < 340;
      el.style.setProperty("--ry", near ? `${clamp(dx / 220) * 24}deg` : "0deg");
      el.style.setProperty("--rx", near ? `${-clamp(dy / 220) * 22}deg` : "0deg");
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const setRef = (el: HTMLElement | null) => {
    ref.current = el;
  };
  const classes = `btn-3d btn-3d-${tone} ${className}`;

  return href ? (
    <a ref={setRef} href={href} className={classes}>
      {children}
    </a>
  ) : (
    <button
      ref={setRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
    >
      {children}
    </button>
  );
}
