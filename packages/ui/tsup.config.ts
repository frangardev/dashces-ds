import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  // Los comentarios JSDoc se conservan en los .d.ts.
  // Componentes con estado, contexto y efectos: en Next.js (App Router) se cargan como Client Components.
  banner: { js: "'use client';" },
  external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react', '@dashces/tokens'],
});
