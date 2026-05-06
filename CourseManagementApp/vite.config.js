import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
   
  base: 'student.com/management/',  // Your desired base path
  
   
  server: {
    port: 3000,
    open: true,  // Auto-open browser
    proxy: {
      '/api': 'http://localhost:8080'  // Proxy API requests
    }
  },
  
  // Build configuration
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true
  }
})