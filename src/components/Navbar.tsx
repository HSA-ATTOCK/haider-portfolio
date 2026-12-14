"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import ThemeSwatches from "./ThemeSwatches";
import { useLiquid } from "./island/useLiquid";
import { useSection } from "./island/useSection";
import "./island/island.css";

const links = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Services", id: "services" },
  { label: "Skills", id: "skills" },
  { label: "Portfolio", id: "portfolio" },
  { label: "Contact", id: "contact" },
];
const ids = links.map(({ id }) => id);
const PHONE = "(max-width: 767px)";

/**
 * Floating menu. Scrolling down shrinks it to a pill that names the current
 * section; scrolling up or pointing at it opens it again. On phones it is
 * always the pill, and a tap unfolds the menu out of it.
 */
export default function Navbar() {
  const island = useRef<HTMLElement>(null);
  const logo = useRef<HTMLAnchorElement>(null);
  const full = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLButtonElement>(null);
  const below = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const blob = useRef<HTMLLIElement>(null);

  const now = useSection(ids);
  const [away, setAway] = useState(false); // scrolled down
  const [awake, setAwake] = useState(false); // pointed at or focused
  const [open, setOpen] = useState(false); // unfolded: colours, and links on phones
  const [hovered, setHovered] = useState<number | null>(null);
  const [fitted, setFitted] = useState(0);
  const small = away && !awake && !open;
  const lit = hovered ?? now;

  useLiquid(
    blob,
    () => list.current?.querySelectorAll<HTMLElement>("li:not([aria-hidden])")[lit],
    `${lit} ${fitted}`,
  );

  const fit = useCallback(() => {
    const el = island.current;
    if (
      !el ||
      !logo.current ||
      !full.current ||
      !pill.current ||
      !below.current
    )
      return;
    const phone = window.matchMedia(PHONE).matches;
    const start = logo.current.offsetLeft + logo.current.offsetWidth;
    const width =
      phone && open
        ? Math.min(340, window.innerWidth - 24)
        : phone || small
          ? start + pill.current.offsetWidth + 8
          : start + full.current.offsetWidth + 8;
    el.style.width = `${width}px`;
    el.style.height = `${60 + (open ? below.current.offsetHeight : 0)}px`;
  }, [open, small]);

  useEffect(() => {
    fit();
    // The section's name, the fonts and the screen can all change the size.
    const sizes = new ResizeObserver(() => {
      fit();
      setFitted((n) => n + 1);
    });
    [logo, full, pill, below].forEach(
      (ref) => ref.current && sizes.observe(ref.current),
    );
    window.addEventListener("resize", fit);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [fit]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      island.current?.style.setProperty(
        "--read",
        String(y / Math.max(1, height)),
      );
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > 120);
      setOpen(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPress = (e: PointerEvent) => {
      if (!island.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onPill = () => {
    if (window.matchMedia(PHONE).matches) {
      setOpen(!open);
      return;
    }
    // The pill is about to disappear, so a keyboard user moves on to the links.
    flushSync(() => setAwake(true));
    list.current?.querySelectorAll("a")[now]?.focus({ preventScroll: true });
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 md:top-4">
      <nav
        ref={island}
        aria-label="Main"
        className={`island ${small ? "is-small" : ""} ${open ? "is-open" : ""}`}
        onPointerEnter={(e) => e.pointerType === "mouse" && setAwake(true)}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          setAwake(false);
          setHovered(null);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setAwake(false);
        }}
      >
        <div className="island-row">
          <a ref={logo} href="#home" data-logo className="island-logo">
            HSA<span>.</span>
          </a>

          <div className="island-stack">
            <div ref={full} className="island-full">
              <ul ref={list}>
                <li ref={blob} aria-hidden className="island-blob" />
                {links.map(({ label, id }, i) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      data-jump
                      aria-current={i === now ? "true" : undefined}
                      className={i === lit ? "is-lit" : ""}
                      onPointerEnter={(e) =>
                        e.pointerType === "mouse" && setHovered(i)
                      }
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                aria-expanded={open}
                aria-label="Change site colours"
                title="Change site colours"
                onClick={() => setOpen(!open)}
                className="island-colours"
              />
            </div>

            <button
              ref={pill}
              type="button"
              aria-expanded={open}
              aria-label={`Open menu. You are in ${links[now].label}`}
              onClick={onPill}
              className="island-pill"
            >
              <span className="island-ring" />
              <span key={now} className="island-where">
                {links[now].label}
              </span>
              <span className="island-bars" />
            </button>
          </div>
        </div>

        <div ref={below} className="island-below">
          <ul className="md:hidden">
            {links.map(({ label, id }, i) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  data-jump
                  aria-current={i === now ? "true" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <ThemeSwatches />
        </div>
      </nav>
    </header>
  );
}
