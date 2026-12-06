import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../src/static',
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/health':    'http://localhost:8000',
      '/user':      'http://localhost:8000',
      '/interview': 'http://localhost:8000',
      '/question':  'http://localhost:8000',
      '/validate':  'http://localhost:8000',
    },
  },
})
