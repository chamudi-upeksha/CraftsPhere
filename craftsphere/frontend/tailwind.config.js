/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#5C4033",
        secondary: "#A0785A",
        accent: "#D4A96A",
        background: "#FAF6F1",
        surface: "#EDE0D4",
        text: "#2C1A0E",
        success: "#4A7C59",
        error: "#C0392B",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
      }
    },
  },
  plugins: [],
}
