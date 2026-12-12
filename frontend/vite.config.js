import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Gọi /api/... ở dev sẽ được chuyển sang backend FastAPI
    proxy: { '/api': 'http://localhost:8000' },
  },
});
