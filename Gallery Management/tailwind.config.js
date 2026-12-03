/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        gallery: {
          cream: '#FAF8F5',
          stone: '#F2EFE9',
          ink: '#1C1917',
          bronze: '#9A6B32',
          bronzeDark: '#7C5323',
        },
      },
    },
  },
  plugins: [],
};
