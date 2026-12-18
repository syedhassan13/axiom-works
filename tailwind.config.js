/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)', panel: 'rgb(var(--panel) / <alpha-value>)', panel2: 'rgb(var(--panel2) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)', mute: 'rgb(var(--mute) / <alpha-value>)', line: 'rgb(var(--line) / <alpha-value>)',
        phy: 'rgb(var(--phy) / <alpha-value>)', mat: 'rgb(var(--mat) / <alpha-value>)', cs: 'rgb(var(--cs) / <alpha-value>)',
        good: 'rgb(var(--good) / <alpha-value>)', bad: 'rgb(var(--bad) / <alpha-value>)', gold: 'rgb(var(--gold) / <alpha-value>)',
      },
      fontFamily: { display: ['"Trebuchet MS"', '"Segoe UI"', 'ui-rounded', 'system-ui', 'sans-serif'], mono: ['"Cascadia Code"', 'Consolas', 'ui-monospace', 'monospace'] },
    },
  },
  plugins: [],
};
