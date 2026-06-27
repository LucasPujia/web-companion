import { defineConfig } from 'vite';

const fromRoot = (path: string): string => new URL(path, import.meta.url).pathname;

export default defineConfig(({ mode }) => ({
  define: {
    __DEBUG__: JSON.stringify(mode === 'development')
  },
  resolve: {
    alias: {
      '@core': fromRoot('./src/core'),
      '@shared': fromRoot('./src/shared'),
      '@sites': fromRoot('./src/sites')
    }
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: mode === 'development' ? 'inline' : false,
    lib: {
      entry: fromRoot('./src/content/main.ts'),
      formats: ['iife'],
      name: 'WebCompanionContent',
      fileName: () => 'content.js'
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true
      }
    }
  }
}));
