import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// All /api calls are proxied to the Django server from Starter Project #4.
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: true, // lets Codio's https://<box>-5173.codio.io domain through
    proxy: { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true } },
  },
})
