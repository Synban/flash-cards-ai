import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      colors: {
        ink: {
          50: "#f4f6f8",
          100: "#e4e9ef",
          200: "#c9d3df",
          300: "#9eb0c4",
          400: "#6d849d",
          500: "#4a5f78",
          600: "#3a4d62",
          700: "#2f4052",
          800: "#2a3645",
          900: "#1a222c",
          950: "#121820",
        },
        accent: {
          DEFAULT: "#c45c26",
          dim: "#a34a1c",
          glow: "#e8a078",
        },
        surface: "#faf8f5",
      },
      boxShadow: {
        card: "0 2px 8px rgba(18, 24, 32, 0.06), 0 12px 32px rgba(18, 24, 32, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
