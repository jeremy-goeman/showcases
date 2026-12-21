import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Alias minimal aligné sur .quasar/tsconfig.json ("@" -> "src") : suffisant
// pour les tests unitaires (utils/composables purs), pas besoin de reprendre
// toute la config Quasar/Vite (boot files, i18n, etc.) pour ça.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.spec.ts'],
  },
});
