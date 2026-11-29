import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

const resolve = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  publicDir: 'public',
  resolve: {
    alias: {
      '-': resolve('./src'),
      '@': resolve('./src/core'),
      '~': resolve('./src/pages')
    }
  },
  build: {
    outDir: 'build'
  }
});
