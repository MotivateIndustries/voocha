import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  root: '.', // Look for index.html in the frontend folder
  build: {
    outDir: 'dist', // Output to frontend/dist
  },
  server: {
    port: 3000, // You can change this if needed
  }
})