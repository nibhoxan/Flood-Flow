/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050F24',
          900: '#0A1F44',
          800: '#102A57',
          700: '#17386F',
          600: '#21498C',
        },
        teal: {
          DEFAULT: '#00C2CB',
          50: '#E6FBFC',
          100: '#C2F4F6',
          300: '#5EE0E6',
          400: '#1FD0D8',
          500: '#00C2CB',
          600: '#009DA5',
          700: '#037A81',
        },
        zone: { low: '#3B82F6', medium: '#FACC15', high: '#EF4444' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(10, 31, 68, 0.25)',
        glow: '0 0 0 1px rgba(0,194,203,0.25), 0 12px 40px -10px rgba(0,194,203,0.45)',
      },
      keyframes: {
        wave: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        ping2: { '0%': { transform: 'scale(1)', opacity: '0.7' }, '100%': { transform: 'scale(2.6)', opacity: '0' } },
      },
      animation: {
        'wave-slow': 'wave 22s linear infinite',
        'wave-mid': 'wave 15s linear infinite',
        'wave-fast': 'wave 10s linear infinite',
        float: 'float 6s ease-in-out infinite',
        ping2: 'ping2 2s cubic-bezier(0,0,0.2,1) infinite',
      },
    },
  },
  plugins: [],
}
