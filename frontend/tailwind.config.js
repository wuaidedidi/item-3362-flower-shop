/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef2f2',
          100: '#fde8e8',
          200: '#fbd5d5',
          300: '#f8b4b4',
          400: '#f98080',
          500: '#e8526c',
          600: '#d6365b',
          700: '#b91c4a',
          800: '#9b1c3e',
          900: '#831b39',
        }
      }
    },
  },
  plugins: [],
}
