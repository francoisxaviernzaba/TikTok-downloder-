module.exports = {
  content: [
    './*.mjs',
    './content/**/*.json'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          500: '#e11d48',
          600: '#be123c'
        }
      }
    }
  },
  safelist: [
    'bg-brand-500',
    'hover:bg-brand-600',
    'text-brand-500',
    'border-brand-500'
  ],
  plugins: []
};
