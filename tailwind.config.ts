import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        void: "#05060a",
        surface: "#0a0d16",
        panel: "#0d1220",
        cyan: {
          neon: "#22e8f5",
        },
        magenta: {
          neon: "#ff2fd0",
        },
        violet: {
          neon: "#8b5cf6",
        },
      },
      fontFamily: {
        display: ["var(--font-orbitron)", "sans-serif"],
        body: ["var(--font-space)", "sans-serif"],
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(34,232,245,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(34,232,245,0.08) 1px, transparent 1px)",
        "radial-fade":
          "radial-gradient(circle at center, rgba(34,232,245,0.15), transparent 70%)",
      },
      backgroundSize: {
        grid: "48px 48px",
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(34,232,245,0.55), 0 0 60px rgba(34,232,245,0.25)",
        "glow-magenta": "0 0 20px rgba(255,47,208,0.55), 0 0 60px rgba(255,47,208,0.2)",
        "glow-violet": "0 0 20px rgba(139,92,246,0.5), 0 0 60px rgba(139,92,246,0.2)",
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
