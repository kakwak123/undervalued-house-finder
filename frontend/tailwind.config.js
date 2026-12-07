/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Neutral ramp tinted toward the brand green.
        paper: "#F1F4F1",
        surface: "#FBFCFB",
        sunken: "#E7ECE8",
        line: "#D3DAD5",
        "line-strong": "#AEB9B2",
        ink: "#15201D",
        muted: "#52605B",
        // Non-text glyphs and control outlines only (3:1 on surface).
        faint: "#76837D",
        // Dominant hue: deep eucalyptus green. Also means "under estimate".
        brand: {
          DEFAULT: "#0B5D50",
          hover: "#094C42",
          pressed: "#073B33",
          tint: "#DCEAE4",
        },
        // Listed above the estimate, failures.
        over: { DEFAULT: "#A33A22", tint: "#F6E3DD" },
        // The one accent: listing events such as a price drop, degraded states.
        signal: { DEFAULT: "#7D5200", dot: "#A86E00", tint: "#F7EBCF" },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', "system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "Consolas", "monospace"],
      },
      fontSize: {
        // 12 / 13 / 14 / 16 / 20 / 28
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.8125rem", { lineHeight: "1.25rem" }],
        base: ["0.875rem", { lineHeight: "1.375rem" }],
        lg: ["1rem", { lineHeight: "1.5rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.75rem", { lineHeight: "2rem" }],
      },
    },
  },
  plugins: [],
};
