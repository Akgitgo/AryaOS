import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(224, 71%, 4%)",
        foreground: "hsl(213, 31%, 91%)",
        card: "hsl(224, 71%, 7%)",
        "card-hover": "hsl(224, 71%, 10%)",
        border: "hsl(216, 34%, 17%)",
        primary: {
          DEFAULT: "#6366f1",
          hover: "#4f46e5",
          glowing: "rgba(99, 102, 241, 0.4)"
        },
        cyan: {
          DEFAULT: "#06b6d4",
          glowing: "rgba(6, 182, 212, 0.4)"
        },
        emerald: {
          DEFAULT: "#10b981",
          glowing: "rgba(16, 185, 129, 0.4)"
        },
        rose: {
          DEFAULT: "#f43f5e",
          glowing: "rgba(244, 63, 94, 0.4)"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
