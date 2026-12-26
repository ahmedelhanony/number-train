import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  // no reload in the middle of a screenshot; the shared preview server runs on 5173
  server: { hmr: false, port: 5173, strictPort: true, watch: { ignored: ['**/docs/**', '**/evidence/**', '**/media/**', '**/dist/**', '**/.cache/**'] } },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 1500 },
  test: { environment: 'node', include: ['tests/**/*.test.{ts,tsx}'], pool: 'threads', maxWorkers: 2 },
});
