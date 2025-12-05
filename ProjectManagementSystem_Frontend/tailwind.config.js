module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f7ff",
          100: "#eef2ff",
          300: "#9aa8ff",
          500: "#4f46e5",
          700: "#312e81"
        }
      },
      boxShadow: {
        card: "0 8px 30px rgba(34,41,47,0.09)"
      },
      borderRadius: {
        xl: "1rem"
      }
    }
  },
  plugins: []
}
