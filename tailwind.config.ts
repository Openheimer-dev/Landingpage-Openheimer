import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { navy: "#14263D", sand: "#E8D8BE" } } },
  plugins: [],
} satisfies Config;
