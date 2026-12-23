/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f3f7f4',
          100: '#e4ede7',
          200: '#c8dcd0',
          300: '#a3c4b0',
          400: '#74a587',
          500: '#4a8362',
          600: '#35694c',
          700: '#2b553e',
          800: '#244B38', // Exact Forest #244B38
          900: '#1a3729', // Deep Rich Forest
          950: '#0f2219', // Midnight Forest
        },
        cream: {
          50: '#FAF8F3', // Light Ivory tint
          100: '#F7F4EB', // Exact Ivory #F7F4EB
          200: '#ede8db',
          300: '#dfd7c5',
          400: '#cdc2aa',
          500: '#b7a88b',
          600: '#9c8c6d',
          700: '#7b6d53',
          800: '#5d523e',
          900: '#40392b',
          950: '#28231a',
        },
        sage: {
          50: '#f6f9f4',
          100: '#DCE6D5', // Exact Sage #DCE6D5
          200: '#c7d8bd',
          300: '#adc59f',
          400: '#8fae7f',
          500: '#719360',
          600: '#577449',
          700: '#435a39',
          800: '#35462d',
          900: '#2a3824',
        },
        harvest: {
          50: '#fbf7ef',
          100: '#f5ebdc',
          200: '#ecd5b6',
          300: '#e2bd8b',
          400: '#D9A35F', // Exact Harvest #D9A35F
          500: '#c88f47',
          600: '#b07736',
          700: '#8f5c2b',
          800: '#724825',
          900: '#5c3a20',
          strawberry: '#c94b59',
          beetroot: '#8b264b',
          mango: '#D9A35F',
          carrot: '#e26727',
          spinach: '#244B38',
          banana: '#eab308',
        },
        ivory: {
          DEFAULT: '#F7F4EB',
        },
        botanical: {
          accent: '#D9A35F', // Harvest
          deep: '#0f2219', // Deep Forest
          surface: '#F7F4EB', // Ivory
          sand: '#DCE6D5', // Sage
          gold: '#D9A35F', // Harvest
          forest: '#244B38', // Forest
          sage: '#DCE6D5', // Sage
          ivory: '#F7F4EB', // Ivory
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(36, 75, 56, 0.05)',
        'elevated': '0 12px 30px rgba(36, 75, 56, 0.09)',
        'card': '0 8px 24px rgba(15, 34, 25, 0.08)',
        'glow-forest': '0 0 35px rgba(36, 75, 56, 0.35)',
        'glow-amber': '0 0 35px rgba(217, 163, 95, 0.35)',
        'glow-harvest': '0 0 35px rgba(217, 163, 95, 0.35)',
        'glow-sage': '0 0 35px rgba(220, 230, 213, 0.45)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'float': 'float 5s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s infinite',
        'spin-slow': 'spin 20s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.7', transform: 'scale(1.06)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
}
