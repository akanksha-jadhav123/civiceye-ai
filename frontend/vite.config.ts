import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  preview: {
    allowedHosts: [
      'civiceye-ai-1-wq59.onrender.com',
      '.onrender.com' // This allows any Render subdomain
    ]
  },
  server: {
    allowedHosts: [
      'civiceye-ai-1-wq59.onrender.com',
      '.onrender.com'
    ]
  }
})