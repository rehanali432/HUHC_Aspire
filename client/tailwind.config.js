/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#FBFBFA',
          ivory: '#FAF9F5',
          subtle: '#F5F5F3',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          elevated: '#FFFFFF',
          muted: '#F5F5F3',
          border: '#E7E5E4',
        },
        navy: {
          950: '#070C18',
          900: '#0B132B',
          850: '#0F172A',
          800: '#1E293B',
          700: '#334155',
        },
        amber: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
          950: '#451A03',
        },
        pedagogical: {
          struggling: {
            bg: '#FEF2F2',
            text: '#991B1B',
            border: '#FECACA',
            solid: '#DC2626',
          },
          developing: {
            bg: '#FFFBEB',
            text: '#92400E',
            border: '#FDE68A',
            solid: '#D97706',
          },
          proficient: {
            bg: '#F0F9FF',
            text: '#075985',
            border: '#BAE6FD',
            solid: '#0284C7',
          },
          mastered: {
            bg: '#F0FDF4',
            text: '#166534',
            border: '#BBF7D0',
            solid: '#16A34A',
          },
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Newsreader', 'Merriweather', 'Georgia', 'serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        subtle: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
        'card-hover': '0 4px 12px -2px rgba(15, 23, 42, 0.06), 0 2px 4px -2px rgba(15, 23, 42, 0.04)',
        elevated: '0 4px 6px -1px rgba(15, 23, 42, 0.05), 0 2px 4px -2px rgba(15, 23, 42, 0.05)',
        modal: '0 20px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.05)',
      },
    },
  },
  plugins: [],
};
