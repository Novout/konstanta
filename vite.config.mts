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
    outDir: 'build',
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three',
              test: /[\\/]node_modules[\\/]three[\\/]/,
              maxSize: 1024 * 1024
            },
            { name: 'gsap', test: /[\\/]node_modules[\\/]gsap[\\/]/ }
          ]
        }
      }
    }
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
