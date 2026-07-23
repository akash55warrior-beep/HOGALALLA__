/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'near-black': '#0A0A0B',
        'layer-1': '#0F0F11',
        'layer-2': '#131315',
        'off-white': '#F5F5F4',
        'muted': '#9A9A9C',
        'accent': '#E5E5E5',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
