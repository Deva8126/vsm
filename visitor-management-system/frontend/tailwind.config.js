/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#38aaf7',
          500: '#0e8fe3',
          600: '#0270c0',
          700: '#03599b',
          800: '#074c80',
          900: '#0c406b',
          950: '#082947',
        }
      }
    },
  },
  plugins: [],
}
