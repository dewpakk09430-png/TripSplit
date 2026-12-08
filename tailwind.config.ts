import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#17154D',
          50: '#EEF0FA',
          100: '#D8DCF2',
          200: '#B0B8E5',
          500: '#252269',
          700: '#1D1A5B',
          900: '#17154D',
        },
        accentOrange: {
          DEFAULT: '#FF8A36',
          50: '#FFF4EB',
          100: '#FFE3CC',
          500: '#FF8A36',
          600: '#EB7420',
        },
        canvas: '#F7F8FC',
        surface: '#FFFFFF',
        ink: {
          primary: '#20213A',
          secondary: '#777B91',
        },
        success: '#16A36A',
        danger: '#E45151',
        stroke: '#E8E9F0',
        // shadcn/ui semantic tokens mapped to TripSplit design tokens
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      boxShadow: {
        card: '0 1px 3px rgba(23, 21, 77, 0.04), 0 4px 14px rgba(23, 21, 77, 0.04)',
        elevated: '0 8px 24px rgba(23, 21, 77, 0.08)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
