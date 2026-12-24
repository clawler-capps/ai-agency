import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // Hover colors only where there is a mouse. On touch they stick after a tap.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        ink: "#0d0f12",
        paper: "#f4f2ed",
        cream: "#faf8f3",
        accent: {
          DEFAULT: "#e85d26",
          // Lighter on hover: the label on an orange fill is ink.
          hover: "#f07440",
          // Orange text under 24px on light backgrounds.
          ink: "#b8430f",
          light: "#e85d261a",
        },
        green: {
          DEFAULT: "#1a6b4e",
          hover: "#155a40",
          light: "#1a6b4e1a",
          border: "#1a6b4e40",
        },
        blue: {
          DEFAULT: "#2d5dce",
          hover: "#2550b8",
          light: "#2d5dce1a",
          border: "#2d5dce40",
        },
        purple: {
          DEFAULT: "#8b5cf6",
          hover: "#7c3aed",
          ink: "#6d28d9", // small purple text on light backgrounds
          soft: "#a78bfa", // and on dark ones
          light: "#8b5cf61a",
          border: "#8b5cf640",
        },
        muted: "#5f5d58",
        border: "#ddd9d0",
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-space-mono)", "monospace"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "hero-texture":
          "radial-gradient(ellipse 100% 60% at 70% 0%, rgba(232,93,38,0.06), transparent)",
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease-out forwards",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
