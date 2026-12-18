/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#101D35',
        royal: '#172B4D',
        gold: { DEFAULT: '#C6A66B', deep: '#8A6D35', soft: '#E9DCC0' },
        ivory: '#FAF8F3',
        mist: '#F1F3F6',
        charcoal: '#252B35',
        slate: '#55606F',
      },
      fontFamily: {
        display: ['"DM Serif Display"', '"Noto Sans Tamil"', 'Georgia', 'serif'],
        sans: ['Manrope', '"Noto Sans Tamil"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        tamil: ['"Noto Sans Tamil"', 'Manrope', 'sans-serif'],
      },
      maxWidth: { prose: '68ch' },
      boxShadow: {
        lift: '0 1px 2px rgba(16,29,53,.06), 0 12px 32px -12px rgba(16,29,53,.18)',
      },
      borderRadius: { panel: '1.25rem' },
    },
  },
  plugins: [],
};
