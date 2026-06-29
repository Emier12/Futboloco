import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Fondo y superficies — "sala de control nocturna"
        base: "#0A0E1A",
        surface: "#141B2E",
        "surface-2": "#1B2540",
        "surface-3": "#222E4D",
        line: "#26324F",
        // Acentos de datos (variables CSS → cambian con el tema por competición)
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          soft: "rgb(var(--accent-soft) / <alpha-value>)",
          dim: "rgb(var(--accent-dim) / <alpha-value>)",
        },
        // Semánticos (resultado / confianza)
        win: "#3DDC97",
        draw: "#FFB800",
        loss: "#FF4D4D",
        // Texto
        ink: "#E6ECFA",
        muted: "#9AA7C6",
        faint: "#7C8AB0",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgb(var(--accent) / 0.15), 0 0 24px -6px rgb(var(--accent) / 0.35)",
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 12px 32px -16px rgba(0,0,0,0.7)",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(rgba(38,50,79,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(38,50,79,0.35) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(60% 60% at 50% 0%, rgb(var(--accent) / 0.12) 0%, rgba(10,14,26,0) 70%)",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s infinite",
        "fade-up": "fade-up 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
