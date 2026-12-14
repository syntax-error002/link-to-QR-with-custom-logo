import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative paths so the build works on GitHub Pages (served from /<repo>/) and any static host.
  base: './',
  test: {
    environment: 'node',
    setupFiles: ['./test/setup.js'],
  },
});
