import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// BrightPath Academy — Vite config for the React frontend.
// Dev server runs on port 5173. "/api" requests are proxied to the
// Express server on port 3000, so the React app can call the same
// API endpoints in dev and in production (see server/index.js).
// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
