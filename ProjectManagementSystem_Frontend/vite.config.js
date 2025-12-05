import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,         // allows using `describe` and `it` globally
    environment: 'jsdom',  // simulates browser for React components
    setupFiles: './src/setupTests.js', // optional, for global setups like jest-dom
  },
})
