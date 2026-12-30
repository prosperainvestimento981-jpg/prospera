/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        prospera: {
          50: '#f0faf4',
          100: '#d9f2e3',
          200: '#b6e5c9',
          300: '#86d1a9',
          400: '#54b885',
          500: '#2f9c69',
          600: '#1f7d54',
          700: '#1a6446',
          800: '#17503a',
          900: '#144231',
        },
      },
    },
  },
  plugins: [],
};
