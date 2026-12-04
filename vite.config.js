import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [react()],
  // During development, Vite serves the normal public/ directory. During a
  // production build, write index.html and hashed assets directly into public/
  // so Vercel's static CDN can serve them alongside the Express Function.
  publicDir: command === 'build' ? false : 'public',
  server: { host: '0.0.0.0', port: 3000, strictPort: true },
  build: {
    outDir: 'public',
    emptyOutDir: false,
    copyPublicDir: false,
    assetsDir: 'assets',
  },
}));
