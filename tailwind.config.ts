import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F7F5',
        surface: '#FFFFFF',
        hover: '#F1F0EC',
        activeRow: '#EBEAE4',
        charcoal: '#181816',
        secondary: '#57554E',
        muted: '#6E6B63',
        hairline: '#E4E3DD',
        borderStrong: '#CFCBC2',
        vermilion: {
          DEFAULT: '#D9481E',
          hover: '#BF3B15',
          light: '#FEF5F1',
          border: '#F5C7B8',
        },
        cobalt: {
          DEFAULT: '#1D4ED8',
          hover: '#1E40AF',
        },
        healthy: {
          bg: '#F0FDF4',
          text: '#166534',
          border: '#BBF7D0',
          dot: '#16A34A',
        },
        attention: {
          bg: '#FFFBEB',
          text: '#92400E',
          border: '#FDE68A',
          dot: '#D97706',
        },
        critical: {
          bg: '#FEF2F2',
          text: '#B91C1C',
          border: '#FECACA',
          dot: '#DC2626',
        },
      },
      borderRadius: {
        sm: '4px',
        md: '6px',
        lg: '6px',
        xl: '6px',
        '2xl': '6px',
        '3xl': '6px',
        tag: '4px',
        panel: '6px',
        logo: '12px',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['var(--font-display)', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.02em',
        eyebrow: '0.08em',
      },
    },
  },
  plugins: [],
};

export default config;
