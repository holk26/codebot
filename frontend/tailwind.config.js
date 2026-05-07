/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#0a0a0f',
          800: '#12121a',
          700: '#1a1a2e',
          600: '#252542',
        },
        accent: {
          DEFAULT: '#8b5cf6',
          hover: '#7c3aed',
        }
      }
    },
  },
  plugins: [],
}
