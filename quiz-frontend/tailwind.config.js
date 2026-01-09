// tailwind.config.js
module.exports = {
  darkMode: 'class', // Enable dark mode using the "dark" class
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#4A90E2",
        secondary: "#F5A623",
        darkBg: "#1a202c", // Dark mode background
        darkText: "#e2e8f0", // Dark mode text
      },
      fontFamily: {
        sans: ['"Inter"', 'sans-serif'],
        heading: ['"Roboto"', 'sans-serif'],
        body: ['"Open Sans"', 'sans-serif'],
      },
      spacing: {
        128: "32rem",
      },
    },
  },
  plugins: [],
};
