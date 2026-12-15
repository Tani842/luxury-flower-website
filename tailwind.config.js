/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        blush: '#F8D7E0',
        champagne: '#E8C89B',
        ivory: '#FDF8F5',
        roseDeep: '#8E3B56',
        lavender: '#C9B8DC',
      },
    },
  },
  plugins: [],
};
