import { defineConfig } from 'vitest/config';
import path from 'path';
export default defineConfig({
  oxc: { jsx: { runtime: 'automatic' } } as any,
  test: { include: ['tests/**/*.test.ts'], testTimeout: 60000 },
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
});
