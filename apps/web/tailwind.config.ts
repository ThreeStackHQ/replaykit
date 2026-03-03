import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0f172a',
        sidebar: '#1e293b',
        card: '#1e293b',
        accent: '#6366f1',
        'accent-hover': '#818cf8',
        border: '#334155',
        muted: '#64748b',
        'muted-foreground': '#94a3b8',
      },
    },
  },
  plugins: [],
}

export default config
