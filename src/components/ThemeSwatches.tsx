"use client";

import { useEffect, useState } from "react";
import { currentTheme, setTheme, themes, type ThemeName } from "./theme";

const names = Object.keys(themes) as ThemeName[];

/** Row of colour choices. Picking one repaints the whole site. */
export default function ThemeSwatches() {
  const [active, setActive] = useState<ThemeName>("neon");
  useEffect(() => setActive(currentTheme()), []);

  return (
    <div
      role="group"
      aria-label="Site colours"
      className="flex items-center justify-center gap-3"
    >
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
              setTheme(name, {
                x: r.left + r.width / 2,
                y: r.top + r.height / 2,
              });
            }}
            style={{
              background: `linear-gradient(135deg, ${cyan}, ${violet}, ${magenta})`,
            }}
            className={`h-10 w-10 rounded-full border-[3px] transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              active === name ? "border-white" : "border-white/20"
            }`}
          />
        );
      })}
    </div>
  );
}
