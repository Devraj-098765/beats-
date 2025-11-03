import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite config for Sellers Portal (port 5174)
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: false,
  },
})

