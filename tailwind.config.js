/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'event-pink': '#F5B8EE',
        'event-peach': '#FDDFD6',
        'event-green': '#C5E8C4',
        'event-blue': '#B3D9FF',
      },
    },
  },
  plugins: [],
};
