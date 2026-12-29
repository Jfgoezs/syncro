import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  test: { globalSetup: './tests/preparar-bd.js', testTimeout: 15000, hookTimeout: 30000 },
});
