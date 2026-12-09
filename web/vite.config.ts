import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Project-site path for GitHub Pages. Production stays on the legacy root for now.
  base: '/quickchat-kr/',
});