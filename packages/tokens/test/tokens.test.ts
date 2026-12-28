// Comprueba que la reorganización en capas no cambió ningún valor de
/* eslint-disable @typescript-eslint/no-explicit-any -- recorre el JSON original sin tipos */
// referencias/crm.tokens.json y que el build produce lo esperado.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { tokens, themes, defaultTheme } from '../dist/tokens.js';

const root = path.resolve(import.meta.dirname, '../../..');
const original = JSON.parse(fs.readFileSync(path.join(root, 'referencias/crm.tokens.json'), 'utf8'));
const dark = tokens['dashces-dark'] as Record<string, { value: unknown; cssVar: unknown; layer: string }>;
const hexOf = (node: { $value: { hex: string } }) => node.$value.hex.toLowerCase();
const px = (node: { $value: { value: number } }) => (node.$value.value === 0 ? '0' : `${node.$value.value}px`);

describe('tokens', () => {
  it('dashces-dark es el tema por defecto', () => {
    expect(defaultTheme).toBe('dashces-dark');
    expect(themes).toContain('dashces-dark');
  });

  it('los colores semánticos conservan sus valores', () => {
    for (const [name, node] of Object.entries(original.color)) {
      if (name.startsWith('$')) continue;
      const ref = (node as { $value: string }).$value.slice(1, -1).split('.');
      const prim = ref.reduce((o: Record<string, unknown>, k) => o[k] as Record<string, unknown>, original) as unknown as {
        $value: { hex: string };
      };
      expect(dark[`color.${name}`]?.value, name).toBe(hexOf(prim));
    }
  });

  it('las texturas conservan colores y geometría', () => {
    for (const [i, t] of Object.entries(original.chart.texture) as [string, Record<string, any>][]) {
      expect(dark[`chart.texture.${i}.ink`]?.value).toBe(hexOf(t.ink));
      expect(dark[`chart.texture.${i}.base`]?.value).toBe(hexOf(t.base));
      const g = t.$extensions['studio.sistema.pattern'];
      expect(dark[`chart.texture.${i}.kind`]?.value).toBe(g.kind);
      expect(dark[`chart.texture.${i}.spacing`]?.value).toBe(String(g.spacing));
      if ('strokeWidth' in g) expect(dark[`chart.texture.${i}.stroke-width`]?.value).toBe(String(g.strokeWidth));
      if ('angle' in g) expect(dark[`chart.texture.${i}.angle`]?.value).toBe(String(g.angle));
      if ('radius' in g) expect(dark[`chart.texture.${i}.dot-radius`]?.value).toBe(String(g.radius));
    }
  });

  it('tipografías, espaciado, radios, tamaños y opacidad conservan sus valores', () => {
    for (const [name, node] of Object.entries(original.typography) as [string, any][]) {
      if (name.startsWith('$')) continue;
      const v = dark[`typography.${name}`]?.value as Record<string, string>;
      const sizeKey = node.$value.fontSize.slice(1, -1).split('.').pop();
      const weightKey = node.$value.fontWeight.slice(1, -1).split('.').pop();
      expect(v['font-size'], name).toBe(px(original.font.size[sizeKey]));
      expect(v['font-weight'], name).toBe(String(original.font.weight[weightKey].$value));
      expect(v['line-height'], name).toBe(String(node.$value.lineHeight));
      expect(v['letter-spacing'], name).toBe(node.$value.letterSpacing.value === 0 ? '0' : `${node.$value.letterSpacing.value}px`);
      expect(v['font-family']).toBe('"Inter Tight", system-ui, sans-serif');
    }
    for (const k of Object.keys(original.space).filter((k) => !k.startsWith('$')))
      expect(dark[`space.${k}`]?.value).toBe(px(original.space[k]));
    const radius = { checkbox: 'sm', row: 'md', panel: 'lg', card: 'xl', pill: 'full' };
    for (const [sem, prim] of Object.entries(radius)) expect(dark[`radius.${sem}`]?.value).toBe(px(original.radius[prim]));
    for (const k of Object.keys(original.size).filter((k) => !k.startsWith('$')))
      expect(dark[`size.${k}`]?.value).toBe(px(original.size[k]));
    expect(dark['opacity.track']?.value).toBe(String(original.opacity.track.$value));
  });

  it('tarjetas: radio 28 y padding 8; controles de 44', () => {
    expect(dark['radius.card']?.value).toBe('28px');
    expect(dark['space.card-padding']?.value).toBe('8px');
    expect(dark['size.control']?.value).toBe('44px');
  });

  it('dashces-light es dashces-dark en claro: solo cambian colores, y el accent es el mismo', () => {
    const light = tokens['dashces-light'] as typeof dark;
    const changed = Object.keys(dark).filter((k) => JSON.stringify(dark[k]!.value) !== JSON.stringify(light[k]!.value));
    expect(changed.filter((k) => dark[k]!.layer === 'semantic' && !/^(color|shadow)\./.test(k))).toEqual([]);
    expect(light['color.accent']?.value).toBe(dark['color.accent']?.value);
    expect(light['color.surface']?.value).toBe('#ffffff');
  });

  it('los textos dan contraste AA en todos los temas', () => {
    const lum = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => {
        const v = parseInt(hex.slice(i, i + 2), 16) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      }) as [number, number, number];
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    for (const theme of themes) {
      const color = (k: string) => (tokens[theme] as typeof dark)[`color.${k}`]!.value as string;
      const pairs = [
        ...['text', 'text-muted', 'accent-text', 'danger'].flatMap((t) => [
          [t, 'surface'],
          [t, 'canvas'],
        ]),
        ['text-inverse', 'surface-inverse'],
        ['text-on-accent', 'accent'],
      ] as [string, string][];
      for (const [fg, bg] of pairs) expect(contrast(color(fg), color(bg)), `${theme}: ${fg} sobre ${bg}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('no expone primitivos', () => {
    expect(Object.keys(dark).some((k) => k.startsWith('primitive.'))).toBe(false);
  });

  it('los tokens de componente apuntan a variables de semánticos', () => {
    const css = fs.readFileSync(path.join(root, 'packages/tokens/dist/themes/dashces-dark.css'), 'utf8');
    expect(css).toContain('--ds-button-primary-background: var(--ds-color-surface-inverse);');
    expect(css).toContain(':root,\n[data-theme="dashces-dark"]');
    const theme = fs.readFileSync(path.join(root, 'packages/tokens/dist/theme.css'), 'utf8');
    expect(theme).toContain('@theme inline');
    expect(theme).toContain('--color-accent: var(--ds-color-accent);');
    expect(theme).toContain('--text-headline: var(--ds-typography-headline-font-size);');
  });
});
