/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bgMain: "#0f0f10",
        bgSidebar: "#141416",
        bgCard: "#1c1c1f",
        borderMain: "#2a2a2e",
        accentPrimary: "#6366f1",
        accentHover: "#4f46e5",
        success: "#22c55e",
        warning: "#f59e0b",
        error: "#ef4444",
        textPrimary: "#f4f4f5",
        textSecondary: "#a1a1aa",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
}
