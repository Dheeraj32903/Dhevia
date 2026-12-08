import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss()
  ],
  server: {
    port: 5173,
    open: false,
    proxy: {
      '/auth': 'http://localhost:2005',
      '/user': 'http://localhost:2005',
      '/eventmanager': 'http://localhost:2005',
      '/admin': 'http://localhost:2005',
      '/event': 'http://localhost:2005',
      '/booking': 'http://localhost:2005'
    }
  }
});
