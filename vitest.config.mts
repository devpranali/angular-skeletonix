import angular from '@analogjs/vite-plugin-angular';
import { defineConfig } from 'vitest/config';

// Unit tests run the Angular compiler through Vite (Analog plugin) in jsdom.
export default defineConfig({
  plugins: [angular({ tsconfig: 'tsconfig.spec.json' })],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
    include: ['tests/unit/**/*.spec.ts'],
  },
});
