import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: {
      index: 'src/index.ts',
    },
    format: ['cjs', 'esm'],
    dts: true,
    clean: true,
    sourcemap: true,
    minify: false,
    treeshake: true,
    splitting: false,
    external: ['react', '@tanstack/react-query'],
  },
  {
    entry: {
      'react/index': 'src/react/index.ts',
    },
    format: ['cjs', 'esm'],
    dts: true,
    clean: false,
    sourcemap: true,
    minify: false,
    treeshake: true,
    splitting: false,
    external: ['react', '@tanstack/react-query'],
  },
]);