# Bitácora

## Paso 1: base — inicio (2026-12-11 11:56)
- Plan aprobado en modo plan (ver `docs/PLAN.md`).
- Hecho: `git init`, `.gitignore`, `.editorconfig`, `tsconfig.base.json`, `scripts/config.mjs` (scope `@dashces`), `package.json` raíz con workspaces (`packages/*`, `apps/*`), `package.json` de cada paquete.
- Dependencias instaladas con npm: TypeScript, ESLint, Prettier, Vitest + Playwright, Storybook, Tailwind v4, Style Dictionary 5, React 19, lucide-react, Testing Library, tsup.
- Decisión: Storybook 11.0.5 (cumple "10.3 o superior"; es la versión actual de npm).
- Problema: `tsup@9` declara Node `^22.18`; el equipo tiene 22.17.1. Solo avisa (EBADENGINE); si falla el build, actualizar Node LTS.
- Pendiente del paso 1: tokens en capas, pipeline, lint, Storybook, pruebas, CI, meta/docs, Button.

## Actualización de stack (2026-12-11 12:12)
- Node 26.15 / npm 11.21. Stack subido a lo último de npm: Storybook 11, Vitest 5, Tailwind 4.3, React 19.3, ESLint 10, jest-dom 8.
- TypeScript se queda en 6.0.3: typescript-eslint 8.75 exige TS <6.1 y TS 7.0.2 rompe la resolución. Revisar al salir una versión compatible.
- Se eliminó el aviso EBADENGINE de tsup.
