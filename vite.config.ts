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
      '@sites': fromRoot('./src/sites'),
      // Preact compat aliases (use Preact instead of React to reduce bundle size)
      'react': 'preact/compat',
      'react-dom': 'preact/compat',
      'react/jsx-runtime': 'preact/jsx-runtime',
      'react/jsx-dev-runtime': 'preact/jsx-dev-runtime'
    }
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    // When running multiple concurrent builds (main + content) we must not
    // empty the output dir on each rebuild because the other watcher may
    // have produced files (e.g. content.js). Keep it false to avoid races.
    emptyOutDir: false,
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
