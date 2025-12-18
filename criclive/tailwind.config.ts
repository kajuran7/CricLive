import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Cricbuzz-like dark theme
        background: {
          DEFAULT: '#0B0F14',
          surface: '#11161C',
          card: '#151B22',
        },
        text: {
          primary: '#E6EDF3',
          secondary: '#AABACB',
        },
        brand: {
          DEFAULT: '#00B140',
          hover: '#1FAD66',
          pressed: '#0E7A43',
        },
        danger: '#D64545',
        warning: '#FFB020',
        info: '#2D9CDB',
        border: {
          DEFAULT: '#21262D',
          hover: '#30363D',
        },
        input: {
          DEFAULT: '#21262D',
          focus: '#30363D',
        },
        // Legacy support
        foreground: '#E6EDF3',
        primary: {
          50: '#E6F7ED',
          100: '#CCF0DB',
          200: '#99E1B7',
          300: '#66D293',
          400: '#33C36F',
          500: '#00B140',
          600: '#1FAD66',
          700: '#0E7A43',
          800: '#0B5F33',
          900: '#084522',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config
