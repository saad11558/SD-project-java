/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f9',
          100: '#d8e1f0',
          200: '#b3c4e1',
          300: '#829fcd',
          400: '#5377b5',
          500: '#355897',
          600: '#274378',
          700: '#1f3560',
          800: '#142341',
          900: '#0b1426',
          950: '#070d19',
        },
        brand: {
          orange: '#F97316',
          orangeHover: '#EA580C',
          orangeLight: '#FFF7ED',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.35s ease-out both',
        slideIn: 'slideIn 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};
