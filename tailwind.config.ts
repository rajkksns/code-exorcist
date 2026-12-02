import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#07070c",
        crypt: "#0f101a",
        slateCrypt: "#181a28",
        parchment: "#efeae1",
        spectral: "#34d399",
        eldritch: "#a855f7",
        crimson: "#f43f5e",
        amberCandle: "#f59e0b",
      },
      fontFamily: {
        gothic: ["Cinzel", "Palatino Linotype", "Book Antiqua", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["JetBrains Mono", "Cascadia Code", "Consolas", "monospace"],
      },
      keyframes: {
        mistDrift: {
          "0%, 100%": { transform: "translate3d(-2%, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(2%, -1.5%, 0) scale(1.03)" },
        },
        pulseRune: {
          "0%, 100%": { opacity: "0.75", filter: "drop-shadow(0 0 6px rgba(244,63,94,0.65))" },
          "50%": { opacity: "1", filter: "drop-shadow(0 0 14px rgba(244,63,94,0.95))" },
        },
        banish: {
          "0%": { transform: "scale(1) translateY(0)", opacity: "1", filter: "blur(0px)" },
          "50%": { transform: "scale(1.04) translateY(-6px)", opacity: "0.7", filter: "blur(1px)" },
          "100%": { transform: "scale(0.88) translateY(-18px)", opacity: "0", filter: "blur(6px)" },
        },
      },
      animation: {
        mist: "mistDrift 14s ease-in-out infinite",
        "pulse-rune": "pulseRune 2.2s ease-in-out infinite",
        banish: "banish 0.55s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
