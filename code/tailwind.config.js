/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#15803d',    // Xanh lá trái cây
        accent: '#f59e0b',     // Cam nổi bật
        'fruit-green': '#166534',
      },
    },
  },
  plugins: [],
}