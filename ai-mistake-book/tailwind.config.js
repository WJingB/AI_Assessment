/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FFF5F0',
          100: '#FFE8DC',
          200: '#FFD4C2',
          300: '#FFB896',
          400: '#FF9B70',
          500: '#FF8560',
          600: '#F06B48',
          700: '#D85538',
          800: '#B3442E',
          900: '#8F3828',
        },
        macaron: {
          pink: '#FFD6E8',
          peach: '#FFE8D6',
          sky: '#D4EEFF',
          mint: '#D4F5E9',
          lemon: '#FFF3C4',
          lavender: '#E8DEFF',
        },
        'macaron-deep': {
          pink: '#E8789A',
          peach: '#E8956A',
          sky: '#5AABE8',
          mint: '#5BC9A0',
          lemon: '#E8C547',
          lavender: '#9B7FE8',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          canvas: '#FAFAFA',
          muted: '#F5F5F5',
          elevated: '#FFFFFF',
        },
        ink: {
          DEFAULT: '#3D3A36',
          secondary: '#6B6560',
          muted: '#9C9590',
          faint: '#C8C2BC',
        },
        cute: {
          sky: '#D4EEFF',
          lavender: '#E8DEFF',
          mint: '#D4F5E9',
          pink: '#FFD6E8',
        },
      },
      fontFamily: {
        sans: ['"Nunito"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        display: ['"Nunito"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 4px 20px -6px rgba(255, 133, 96, 0.12)',
        card: '0 8px 28px -8px rgba(61, 58, 54, 0.08)',
        float: '0 12px 36px -10px rgba(61, 58, 54, 0.12)',
        'macaron-pink': '0 6px 20px -4px rgba(255, 133, 168, 0.35)',
        'macaron-sky': '0 6px 20px -4px rgba(90, 171, 232, 0.35)',
        'macaron-peach': '0 6px 20px -4px rgba(232, 149, 106, 0.35)',
        'macaron-mint': '0 6px 20px -4px rgba(91, 201, 160, 0.35)',
        'macaron-lemon': '0 6px 20px -4px rgba(232, 197, 71, 0.35)',
        'macaron-lavender': '0 6px 20px -4px rgba(155, 127, 232, 0.35)',
        'primary-glow': '0 6px 24px -4px rgba(255, 133, 96, 0.35)',
        inset: 'inset 0 1px 2px rgba(255, 255, 255, 0.8)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      transitionTimingFunction: {
        fluid: 'cubic-bezier(0.32, 0.72, 0, 1)',
        bounce: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      animation: {
        'flip-in': 'flipIn 0.4s cubic-bezier(0.32, 0.72, 0, 1)',
        'fade-up': 'fadeUp 0.6s cubic-bezier(0.32, 0.72, 0, 1) forwards',
        'bounce-soft': 'bounceSoft 2s infinite',
        wiggle: 'wiggle 2.5s ease-in-out infinite',
        float: 'float 3s ease-in-out infinite',
      },
      keyframes: {
        flipIn: {
          '0%': { transform: 'rotateY(90deg)', opacity: '0' },
          '100%': { transform: 'rotateY(0)', opacity: '1' },
        },
        fadeUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
};
