import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-quicksand)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['var(--font-quicksand)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#1D1D1F',
          secondary: '#6E6E73',
          muted: '#86868B',
          faint: '#A1A1A6',
        },
        brand: {
          50: '#EAF4EF',
          100: '#D7ECE1',
          400: '#6FC6A0',
          500: '#2B7F5C',
          600: '#246B4E',
          900: '#0E2A1C',
        },
      },
      keyframes: {
        'mic-ripple': {
          '0%': { transform: 'scale(1)', opacity: '0.5' },
          '100%': { transform: 'scale(1.7)', opacity: '0' },
        },
      },
      animation: {
        'mic-ripple': 'mic-ripple 1.8s ease-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
