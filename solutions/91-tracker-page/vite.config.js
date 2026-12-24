import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // While you work, Vite serves the page and hands every request for /api to your Node server.
  server: { proxy: { '/api': 'http://localhost:3000' } },
});
