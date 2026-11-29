/// <reference types="vitest/config" />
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
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts'],
    restoreMocks: true,
    unstubGlobals: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/core/pixi/plugins/**']
    }
  }
});
