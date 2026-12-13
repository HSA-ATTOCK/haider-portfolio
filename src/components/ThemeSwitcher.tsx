"use client";

import { useEffect, useState } from "react";
import { Palette } from "lucide-react";
import { currentTheme, setTheme, themes, type ThemeName } from "./theme";

const names = Object.keys(themes) as ThemeName[];

/** Row of colour choices. Picking one repaints the whole site. */
export function ThemeSwatches() {
  const [active, setActive] = useState<ThemeName>("neon");
  useEffect(() => setActive(currentTheme()), []);

  return (
    <div role="group" aria-label="Site colours" className="flex items-center gap-3">
      {names.map((name) => {
        const { label, cyan, violet, magenta } = themes[name];
        return (
          <button
            key={name}
            type="button"
            title={label}
            aria-label={`${label} colours`}
            aria-pressed={active === name}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setActive(name);
              setTheme(name, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            style={{ background: `linear-gradient(135deg, ${cyan}, ${violet}, ${magenta})` }}
            className={`h-10 w-10 rounded-full border-[3px] transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              active === name ? "border-white" : "border-white/20"
            }`}
          />
        );
      })}
    </div>
  );
}

/** Menu button that opens the colour choices. */
export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onPress = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest("[data-theme-menu]")) setOpen(false);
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

  return (
    <div data-theme-menu className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Change site colours"
        title="Change site colours"
        className="flex h-10 w-10 items-center justify-center rounded-full text-cyan-neon transition-colors hover:bg-white/10"
      >
        <Palette size={20} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-3 rounded-xl border border-white/10 bg-panel p-4 shadow-2xl">
          <ThemeSwatches />
        </div>
      )}
    </div>
  );
}
