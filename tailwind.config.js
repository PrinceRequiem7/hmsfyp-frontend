/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        brand:   { DEFAULT: '#5B5BD6', dark: '#4747C2', light: '#EEF0FF', mid: '#818CF8' },
        primary: { 50:'#EEF0FF', 100:'#E0E7FF', 200:'#C7D2FE', 300:'#A5B4FC', 400:'#818CF8', 500:'#6366F1', 600:'#5B5BD6', 700:'#4747C2', 800:'#3730A3', 900:'#312E81' },
      },
      borderRadius: { xl:'16px', '2xl':'20px', '3xl':'24px' },
      boxShadow: {
        card:    '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)',
        'card-md':'0 4px 16px 0 rgb(91 91 214 / 0.10), 0 1px 3px 0 rgb(0 0 0 / 0.06)',
        'card-lg':'0 8px 32px 0 rgb(91 91 214 / 0.15)',
        modal:   '0 20px 60px -12px rgb(91 91 214 / 0.20)',
      },
      animation: {
        'fade-in':       'fade-in 0.15s ease',
        'slide-up':      'slide-up 0.2s cubic-bezier(.34,1.56,.64,1)',
        'slide-in-right':'slide-in-right 0.25s cubic-bezier(.34,1.56,.64,1)',
        'shimmer':       'shimmer 1.4s infinite',
      },
      keyframes: {
        'fade-in':        { from:{ opacity:'0' }, to:{ opacity:'1' } },
        'slide-up':       { from:{ opacity:'0', transform:'translateY(16px) scale(0.98)' }, to:{ opacity:'1', transform:'translateY(0) scale(1)' } },
        'slide-in-right': { from:{ opacity:'0', transform:'translateX(20px)' }, to:{ opacity:'1', transform:'translateX(0)' } },
        'shimmer':        { to:{ backgroundPosition:'-200% 0' } },
      },
    },
  },
  plugins: [],
}
