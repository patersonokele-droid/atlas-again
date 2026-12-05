
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [react()],

  // Keep existing public files; do not copy them during production build.
  publicDir: command === 'build' ? false : 'public',

  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true
  },

  build: {
    outDir: 'public',
    emptyOutDir: false,
    assetsDir: 'assets'
  }
}));