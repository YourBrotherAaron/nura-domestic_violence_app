// Material Design 3 colour roles for the research spike (see spike/tokens.ts).
// Each role becomes a class like `bg-m3-primary` or `text-m3-on-surface`, backed by a
// CSS variable, so light/dark (or a new design) only swaps the variable values.
const m3Roles = Object.keys(require('./spike/tokens.generated.json').light);
const toKebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const m3Colors = Object.fromEntries(
  m3Roles.map((r) => [toKebab(r), `rgb(var(--m3-${toKebab(r)}) / <alpha-value>)`])
);

// Nura colour roles (see nura/theme/schemes.ts). Each role becomes a class like
// `bg-nura-action` or `text-nura-on-surface`; the values come from the active scheme.
const nuraRoles = [
  'bg', 'surface', 'container', 'container-high', 'on-surface', 'on-surface-var',
  'outline', 'outline-var', 'primary', 'on-primary', 'primary-container', 'on-primary-container',
  'highlight', 'action', 'on-action', 'action-hover', 'action-ink', 'error', 'on-error',
  'inverse', 'on-inverse',
];
const nuraColors = Object.fromEntries(
  nuraRoles.map((r) => [r, `rgb(var(--nura-${r}) / <alpha-value>)`])
);

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./nura/**/*.{js,jsx,ts,tsx}",
  ],
  // 'class' stops NativeWind crashing on web ("Cannot manually set color scheme").
  darkMode: 'class',
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        manrope: ['Manrope_400Regular'],
        'manrope-medium': ['Manrope_500Medium'],
        'manrope-semibold': ['Manrope_600SemiBold'],
        'manrope-bold': ['Manrope_700Bold'],
      },
      colors: {
        m3: m3Colors,
        nura: nuraColors,
        teal: {
          dark: '#1F4D4F',
          DEFAULT: '#2E6F70',
        },

        sage: '#7FA89C',
        mint: '#A8C5B8',

        neutral: {
          50: '#F7F8F7',
          100: '#EAEDED',
          200: '#D6DADB',
          400: '#9AA3A3',
          900: '#1E1E1E',
        },

        success: '#7FA89C',
        info: '#5E8BBF',
        warning: '#E0B663',
        error: '#C9666B',
      },

      borderRadius: {
        card: '20px',
      },

      boxShadow: {
        card: '0 4px 10px rgba(0,0,0,0.05)',
      },
    },
  },
};
