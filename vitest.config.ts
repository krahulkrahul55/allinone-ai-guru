import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    server: {
      deps: {
        external: [/^node:/],
      },
    },
  },
  ssr: {
    external: ['node:sqlite'],
  },
});
