import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./src/app/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#F5F0EC",
        surface: "#FFFFFF",
        ink: "#0F172A",
        muted: "#64748B",
        brand: "#0B1220",
        accent: "#C59A6D",
        line: "#E7DFD8",
      },
      boxShadow: {
        soft: "0 12px 32px rgba(15, 23, 42, 0.10)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
}
export default config
