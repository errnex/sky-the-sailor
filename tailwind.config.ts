import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/hooks/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
    "./src/services/**/*.{ts,tsx}",
    "./src/store/**/*.{ts,tsx}",
    "./src/utils/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          base: "#f5f5f4",
          muted: "#e7e5e4",
          panel: "#ffffff",
          raised: "#fafaf9"
        },
        ink: {
          primary: "#1c1917",
          secondary: "#57534e",
          muted: "#78716c"
        }
      },
      boxShadow: {
        line: "0 0 0 1px rgba(28, 25, 23, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
