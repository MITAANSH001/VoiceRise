/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#F7F7F4',
          soft: '#FFFFFF',
          dark: '#0F1215',
          darkSoft: '#171B1F',
        },
        ink: {
          DEFAULT: '#14161A',
          soft: '#4B5058',
          faint: '#8A9099',
          inverted: '#F7F7F4',
        },
        line: {
          DEFAULT: '#E6E5E0',
          dark: '#262B31',
        },
        brand: {
          50: '#EAF5F0',
          100: '#CFE9DC',
          300: '#7EC4A6',
          500: '#1F6F54',
          600: '#195A44',
          700: '#134534',
        },
        amber: {
          400: '#EFB458',
          500: '#E8A33D',
          600: '#C4832A',
        },
        coral: {
          400: '#E8836B',
          500: '#DE6A4E',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '14px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20,22,26,0.04), 0 8px 24px -12px rgba(20,22,26,0.10)',
        pop: '0 4px 12px -2px rgba(20,22,26,0.14)',
      },
      keyframes: {
        blink: {
          '0%, 49%': { opacity: 1 },
          '50%, 100%': { opacity: 0 },
        },
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(1)', opacity: 0.55 },
          '100%': { transform: 'scale(1.9)', opacity: 0 },
        },
      },
      animation: {
        blink: 'blink 1s step-end infinite',
        fadeUp: 'fadeUp 0.5s ease-out both',
        pulseRing: 'pulseRing 1.6s ease-out infinite',
      },
    },
  },
  plugins: [],
}
