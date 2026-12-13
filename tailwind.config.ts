import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        void: "rgb(var(--void) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        panel: "rgb(var(--panel) / <alpha-value>)",
        cyan: {
          neon: "rgb(var(--c1) / <alpha-value>)",
        },
        magenta: {
          neon: "rgb(var(--c3) / <alpha-value>)",
        },
        violet: {
          neon: "rgb(var(--c2) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-orbitron)", "sans-serif"],
        body: ["var(--font-space)", "sans-serif"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgb(var(--c1)/0.08) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--c1)/0.08) 1px, transparent 1px)",
        "radial-fade":
          "radial-gradient(circle at center, rgb(var(--c1)/0.15), transparent 70%)",
      },
      backgroundSize: {
        grid: "48px 48px",
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgb(var(--c1)/0.55), 0 0 60px rgb(var(--c1)/0.25)",
        "glow-magenta": "0 0 20px rgb(var(--c3)/0.55), 0 0 60px rgb(var(--c3)/0.2)",
        "glow-violet": "0 0 20px rgb(var(--c2)/0.5), 0 0 60px rgb(var(--c2)/0.2)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-18px)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.6" },
          "50%": { opacity: "1" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "pulse-glow": "pulseGlow 3s ease-in-out infinite",
        scan: "scan 3s linear infinite",
        marquee: "marquee 22s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
