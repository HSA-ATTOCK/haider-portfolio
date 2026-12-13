"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeSwitcher, { ThemeSwatches } from "./ThemeSwitcher";

const links = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Skills", href: "#skills" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-500 ${
        scrolled
          ? "glass-panel py-3 shadow-[0_0_30px_rgb(var(--c1)/0.08)]"
          : "bg-transparent py-6"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <a
          href="#home"
          data-logo
          className="font-display text-xl font-bold tracking-widest text-white"
        >
          HSA<span className="text-cyan-neon">.</span>
        </a>

        <ul className="hidden items-center gap-5 md:flex lg:gap-10">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                data-warp
                className="group relative font-body text-sm uppercase tracking-widest text-gray-300 transition-colors hover:text-cyan-neon"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-cyan-neon shadow-glow-cyan transition-all duration-300 group-hover:w-full" />
              </a>
            </li>
          ))}
          <li>
            <ThemeSwitcher />
          </li>
        </ul>

        <button
          className="-mr-2 flex h-10 w-10 shrink-0 items-center justify-center text-white md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {open && (
        <div className="glass-panel mx-6 mt-4 flex flex-col gap-1 rounded-md p-4 md:hidden">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              data-warp
              onClick={() => setOpen(false)}
              className="rounded px-3 py-3 font-body text-sm uppercase tracking-widest text-gray-300 hover:bg-white/5 hover:text-cyan-neon"
            >
              {link.label}
            </a>
          ))}
          <div className="px-3 pb-1 pt-3">
            <ThemeSwatches />
          </div>
        </div>
      )}
    </header>
  );
}
