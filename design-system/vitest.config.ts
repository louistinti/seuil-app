import { defineConfig } from 'vitest/config';

// Tests des outils du design system. Lancés à part de ceux de l'outil : npm run ds:test.
export default defineConfig({
  test: {
    include: ['design-system/**/*.test.ts'],
  },
});
