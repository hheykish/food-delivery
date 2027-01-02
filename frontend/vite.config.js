import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // pinned so the storefront is always :5174 (admin is :5173) regardless
  // of which terminal is started first
  server: { port: 5174, strictPort: true },
})
