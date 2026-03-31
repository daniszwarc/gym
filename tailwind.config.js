/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#08120f',
        panel: '#101a16',
        line: '#1f2d27',
        glow: '#6ee7b7',
        ember: '#fb923c',
        mist: '#d1fae5',
      },
      boxShadow: {
        lift: '0 18px 45px rgba(0, 0, 0, 0.35)',
      },
      backgroundImage: {
        'hero-radial':
          'radial-gradient(circle at top, rgba(110, 231, 183, 0.22), transparent 38%), radial-gradient(circle at 80% 20%, rgba(251, 146, 60, 0.14), transparent 28%)',
      },
    },
  },
  plugins: [],
};
