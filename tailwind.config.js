/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Zen Maru Gothic"', 'sans-serif'],
      },
      colors: {
        pastel: {
          pink: '#ffadad',
          orange: '#ffd6a5',
          yellow: '#fdffb6',
          green: '#caffbf',
          cyan: '#9bf6ff',
          blue: '#a0c4ff',
          purple: '#bdb2ff',
          lavender: '#ffc6ff',
          white: '#fffffc',
        }
      }
    },
  },
  plugins: [],
}
