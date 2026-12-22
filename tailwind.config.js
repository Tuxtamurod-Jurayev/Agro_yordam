/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      colors: {
        paper: 'var(--bg)',
        surface: 'var(--surface)',
        stone: 'var(--surface-muted)',
        line: 'var(--border)',
        'line-strong': 'var(--border-strong)',
        ink: 'var(--text)',
        'ink-secondary': 'var(--text-secondary)',
        'ink-muted': 'var(--text-muted)',
        accent: 'var(--accent)',
        'accent-hover': 'var(--accent-hover)',
        'accent-soft': 'var(--accent-soft)',
        terracotta: 'var(--terracotta)',
      },
      boxShadow: {
        subtle: 'var(--shadow-glass)',
        modal: 'var(--shadow-modal)',
        float: 'var(--shadow-float)',
      },
    },
  },
  plugins: [],
}
