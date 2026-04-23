import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./hooks/**/*.{js,ts,jsx,tsx,mdx}",
    "./store/**/*.{js,ts,jsx,tsx,mdx}",
    "./utils/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#00C896",
        accent: "#3B82F6",
        background: "#0A0F1E",
        glass: "rgba(255, 255, 255, 0.08)",
        glassBorder: "rgba(255, 255, 255, 0.12)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.24)",
        glow: "0 0 0 1px rgba(0, 200, 150, 0.25), 0 10px 40px rgba(0, 200, 150, 0.18)"
      },
      backgroundImage: {
        "hero-gradient":
          "radial-gradient(circle at top, rgba(0, 200, 150, 0.18), transparent 35%), radial-gradient(circle at bottom right, rgba(59, 130, 246, 0.18), transparent 25%), linear-gradient(180deg, rgba(10, 15, 30, 0.98), rgba(10, 15, 30, 1))",
        "glass-gradient":
          "linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))"
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" }
        },
        "pulse-slow": {
          "0%, 100%": { opacity: "0.7", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" }
        },
        "slide-in": {
          "0%": { opacity: "0", transform: "translateX(24px)" },
          "100%": { opacity: "1", transform: "translateX(0)" }
        }
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        float: "float 6s ease-in-out infinite",
        "pulse-slow": "pulse-slow 3s ease-in-out infinite",
        shimmer: "shimmer 7s linear infinite",
        "slide-in": "slide-in 0.4s ease-out both"
      }
    }
  },
  plugins: []
};

export default config;
