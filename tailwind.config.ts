import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF8F5',
        surface: '#FFFFFF',
        well: '#F3EFE9',
        line: '#EAE4DC',
        crema: {
          DEFAULT: '#C2783E',
          dark: '#A8642E',
          soft: '#FBF3EC',
        },
        roast: {
          DEFAULT: '#1C1917',
          badge: '#1A120E',
          muted: '#57534E',
          subtle: '#78716C',
        },
        feedback: {
          success: '#2E7D5B',
          'success-soft': '#ECF6F1',
          warn: '#D97706',
          'warn-soft': '#FEF5E7',
          error: '#C0392B',
          'error-soft': '#FDEDEC',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
