/**
 * AetherCast - Vite Configuration
 * 🐢 Developed by Eren (@AarontheGalaxy - https://github.com/AarontheGalaxy)
 *
 * Build configuration for the React renderer process.
 * Uses Vite for fast HMR during development.
 *
 * @module vite.config
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// 🐢 Export Vite configuration
export default defineConfig({
  plugins: [react()],
  base: './',
  root: 'src/renderer',
  build: {
    outDir: '../../dist/renderer',
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src/renderer'),
    },
  },
  server: {
    port: 5173,
  },
});
