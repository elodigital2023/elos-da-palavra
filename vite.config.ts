import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativo: o mesmo build roda na homologação (Artifact) e em Vercel/Cloudflare Pages.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { outDir: 'dist', sourcemap: false, target: 'es2020' },
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
  },
});
