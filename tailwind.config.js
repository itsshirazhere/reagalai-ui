/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        accent: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        success: {
          light: '#10b981',
          DEFAULT: '#059669',
          dark: '#047857',
        },
        warning: {
          light: '#f59e0b',
          DEFAULT: '#d97706',
          dark: '#b45309',
        },
        danger: {
          light: '#ef4444',
          DEFAULT: '#dc2626',
          dark: '#b91c1c',
        },
        surface: {
          bg:      '#fafafa',
          DEFAULT: '#ffffff',
          2:       '#f5f3ff',
          text:    '#0f172a',
          text2:   '#64748b',
          border:  '#e2e8f0',
        },
        dark: {
          bg:      '#0d0a1a',
          surface: '#1a1427',
          surface2:'#231b35',
          text:    '#f1f5f9',
          text2:   '#94a3b8',
          border:  '#2d2545',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      animation: {
        'shimmer':       'shimmer 2s linear infinite',
        'float':         'float 6s ease-in-out infinite',
        'glow-pulse':    'glow-pulse 2s ease-in-out infinite',
        'count-up':      'count-up 1s ease-out forwards',
        'fade-in':       'fade-in 0.4s ease-out',
        'slide-in-left': 'slide-in-left 0.4s ease-out',
        'spin-slow':     'spin 8s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(124,58,237,0.5)' },
          '50%':      { boxShadow: '0 0 20px rgba(124,58,237,0.9)' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-16px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
      },
      backgroundImage: {
        'gradient-radial':  'radial-gradient(var(--tw-gradient-stops))',
        'gradient-mesh':    'radial-gradient(at 40% 20%, #7c3aed33 0px, transparent 50%), radial-gradient(at 80% 0%, #4f46e533 0px, transparent 50%), radial-gradient(at 0% 50%, #7c3aed22 0px, transparent 50%)',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'brand':    '0 4px 24px -4px rgba(124,58,237,0.4)',
        'brand-lg': '0 8px 40px -4px rgba(124,58,237,0.5)',
        'glass':    '0 4px 24px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
