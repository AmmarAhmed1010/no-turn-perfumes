import { authPlugin } from './server/auth-plugin.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [authPlugin(), react(), tailwindcss()],
  server: { host: '0.0.0.0', port: 5190, strictPort: true },
  preview: { host: 'localhost' },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/gsap/')) return 'gsap'
        },
      },
    },
  },
})
