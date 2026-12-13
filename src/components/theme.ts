export type ThemeName = "neon" | "solar" | "matrix" | "ice";
export type Tone = "cyan" | "violet" | "magenta" | "void";

/**
 * Colours for every theme. The tone names come from the default theme; the
 * matching CSS variables live in globals.css.
 */
export const themes: Record<ThemeName, { label: string } & Record<Tone, string>> = {
  neon: {
    label: "Neon",
    cyan: "#22e8f5",
    violet: "#8b5cf6",
    magenta: "#ff2fd0",
    void: "#05060a",
  },
  solar: {
    label: "Solar",
    cyan: "#ffd21f",
    violet: "#ff7a18",
    magenta: "#ff2e4d",
    void: "#0d0503",
  },
  matrix: {
    label: "Matrix",
    cyan: "#b6ff3c",
    violet: "#19e68c",
    magenta: "#00b3a4",
    void: "#020a06",
  },
  ice: {
    label: "Ice",
    cyan: "#d6f4ff",
    violet: "#7cc4ff",
    magenta: "#4f7dff",
    void: "#040a18",
  },
};

/** Fired after the colours change, so canvases can redraw in the new ones. */
export const THEME_EVENT = "themechange";
export const THEME_KEY = "theme";

export const currentTheme = (): ThemeName => {
  const name = document.documentElement.dataset.theme as ThemeName | undefined;
  return name && name in themes ? name : "neon";
};

/** A theme colour for canvas and WebGL, where CSS variables do not work. */
export const themeColor = (tone: Tone) => themes[currentTheme()][tone];

type ViewTransition = { ready: Promise<void>; finished: Promise<void> };

/** Repaints the whole site, spreading from the given point. */
export function setTheme(name: ThemeName, from: { x: number; y: number }) {
  if (name === currentTheme()) return;
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = name;
    try {
      localStorage.setItem(THEME_KEY, name);
    } catch {
      // Private browsing: the choice just lasts until the next visit.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const doc = document as Document & {
    startViewTransition?: (update: () => void) => ViewTransition;
  };
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || still) {
    apply();
    return;
  }

  const radius = Math.hypot(
    Math.max(from.x, window.innerWidth - from.x),
    Math.max(from.y, window.innerHeight - from.y)
  );
  doc
    .startViewTransition(apply)
    .ready.then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${from.x}px ${from.y}px)`,
            `circle(${radius}px at ${from.x}px ${from.y}px)`,
          ],
        },
        {
          duration: 950,
          easing: "cubic-bezier(.6,0,.2,1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {});
}
