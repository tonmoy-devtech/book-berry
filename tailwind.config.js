import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  // `dark:` utilities follow the navbar theme toggle (daisyUI's data-theme), not just the OS setting.
  darkMode: ['selector', '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [daisyui],
}

