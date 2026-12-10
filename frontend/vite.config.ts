import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: [
      'civiceye-ai-1-wq59.onrender.com',
      '.onrender.com'
    ]
  },
  server: {
    allowedHosts: [
      'civiceye-ai-1-wq59.onrender.com',
      '.onrender.com'
    ]
  }
})