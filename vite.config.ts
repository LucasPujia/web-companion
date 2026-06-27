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
    emptyOutDir: true,
    sourcemap: mode === 'development' ? 'inline' : false,
    rollupOptions: {
      input: {
        popup: fromRoot('./popup.html'),
        background: fromRoot('./src/background/main.ts')
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  }
}));
