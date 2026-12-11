import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  // Los comentarios JSDoc se conservan en los .d.ts.
  external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react', '@dashces/tokens'],
});
