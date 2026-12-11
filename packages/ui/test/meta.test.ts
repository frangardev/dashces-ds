// Toda metadata está completa y sus ejemplos apuntan a stories que existen.
import { describe, expect, it } from 'vitest';
import type { ComponentMeta } from '../src/meta/types';

const metaModules = import.meta.glob<Record<string, unknown>>('../src/components/*/*.meta.ts', { eager: true });
const storyModules = import.meta.glob<Record<string, unknown>>('../src/components/*/*.stories.tsx', { eager: true });

const toId = (s: string) =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const storyIds = new Set<string>();
for (const mod of Object.values(storyModules)) {
  const { title, id } = mod.default as { title: string; id?: string };
  const base = id ?? title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  for (const key of Object.keys(mod)) if (key !== 'default') storyIds.add(`${base}--${toId(key)}`);
}

const metas = Object.entries(metaModules).map(([file, mod]) => [file, Object.values(mod)[0] as ComponentMeta] as const);

describe('metadata', () => {
  it('hay una metadata por componente', () => {
    expect(metas.length).toBe(Object.keys(storyModules).length);
  });

  it.each(metas)('%s está completa y sus ejemplos existen', (file, meta) => {
    expect(file).toContain(`/${meta.name}/`);
    for (const key of [
      'whenToUse',
      'whenNotToUse',
      'anatomy',
      'variants',
      'states',
      'content',
      'tokens',
      'composition',
      'doAndDont',
      'examples',
      'relatedComponents',
    ] as const) {
      expect(meta[key].length, `${meta.name}.${key}`).toBeGreaterThan(0);
    }
    expect(meta.summary.length).toBeGreaterThan(20);
    expect(meta.colorRules.accent).toBeTruthy();
    expect(meta.colorRules.danger).toBeTruthy();
    for (const e of meta.examples) expect(storyIds, `${meta.name}: ${e.storyId}`).toContain(e.storyId);
  });
});
