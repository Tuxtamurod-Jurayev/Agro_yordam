/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      colors: {
        paper: '#F7F7F5',
        surface: '#FFFFFF',
        stone: '#F1F1EE',
        line: '#E4E4DF',
        'line-strong': '#D0D0C8',
        ink: '#161618',
        'ink-secondary': '#52525B',
        'ink-muted': '#71717A',
        accent: '#0F4C5C',
        'accent-hover': '#0B3946',
        'accent-soft': '#EAF1F3',
        terracotta: '#B4532A',
      },
      boxShadow: {
        subtle: '0 1px 2px rgba(22, 22, 24, 0.04)',
        modal: '0 20px 60px rgba(22, 22, 24, 0.14)',
        float: '0 8px 30px rgba(22, 22, 24, 0.08)',
      },
    },
  },
  plugins: [],
}
