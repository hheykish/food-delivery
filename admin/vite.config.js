import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // pinned so the admin panel is always :5173 (storefront is :5174) regardless
  // of which terminal is started first
  server: { port: 5173, strictPort: true },
})
