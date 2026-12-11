import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { runtimeTokens } from '@dashces/tokens/runtime';
import { tokens, defaultTheme } from '@dashces/tokens';
import { TextureDefs, TextureSwatch, textureCount, textureDefsMeta, textureFill, textureFor, textureId } from './index';
import { textureClasses } from './TextureDefs';

const patterns = (c: HTMLElement | Document = document) => [...c.querySelectorAll('pattern')];

describe('TextureDefs', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    document.getElementById('tema-prueba')?.remove();
  });

  it('hay una clase de color por cada textura de los tokens', () => {
    const fromTokens = Object.keys(tokens[defaultTheme]).filter((k) => /^chart\.texture\.\d+\.ink$/.test(k)).length;
    expect(textureCount).toBe(fromTokens);
    expect(textureClasses).toHaveLength(textureCount);
  });

  it('textureFor reparte en orden y repite al pasar del máximo', () => {
    expect(textureFor(0)).toBe(1);
    expect(textureFor(textureCount - 1)).toBe(textureCount);
    expect(textureFor(textureCount)).toBe(1);
    expect(textureFor(-1)).toBe(textureCount);
    expect(textureId('g', 3)).toBe('g-texture-3');
    expect(textureFill('g', 3)).toBe('url(#g-texture-3)');
  });

  it('define todas las texturas con la geometría del tema por defecto', () => {
    render(
      <svg>
        <TextureDefs idPrefix="t" />
      </svg>,
    );
    const ps = patterns();
    expect(ps).toHaveLength(textureCount);
    // Textura 1: líneas a 45°, separación 6, grosor 1.6 (dashces-dark).
    const p1 = document.getElementById('t-texture-1')!;
    expect(p1.getAttribute('data-kind')).toBe(runtimeTokens['chart.texture.1.kind'].value);
    expect(p1.getAttribute('width')).toBe('6');
    expect(p1.getAttribute('patternTransform')).toBe('rotate(-45)');
    expect(p1.querySelector('line')).toHaveAttribute('stroke-width', '1.6');
    expect(p1.querySelector('rect')?.getAttribute('class')).toContain('fill-chart-texture-1-base');
    // Textura 2: horizontales, sin rotación.
    expect(document.getElementById('t-texture-2')!.hasAttribute('patternTransform')).toBe(false);
    // Puntos y cuadrícula.
    const dots = ps.find((p) => p.getAttribute('data-kind') === 'dots')!;
    expect(dots.querySelector('circle')).not.toBeNull();
    const cross = ps.find((p) => p.getAttribute('data-kind') === 'crosshatch')!;
    expect(cross.querySelectorAll('line')).toHaveLength(2);
  });

  it('solo define las texturas pedidas y descarta las inválidas', () => {
    render(
      <svg>
        <TextureDefs idPrefix="t" textures={[2, 0, 99, 1.5, 3]} />
      </svg>,
    );
    expect(patterns().map((p) => p.id)).toEqual(['t-texture-2', 't-texture-3']);
  });

  it('lee la geometría del tema activo y la actualiza al cambiar data-theme', async () => {
    const style = document.createElement('style');
    style.id = 'tema-prueba';
    style.textContent = `[data-theme="prueba"] { --ds-chart-texture-1-spacing: 10; --ds-chart-texture-1-kind: dots; --ds-chart-texture-1-dot-radius: 2; }`;
    document.head.append(style);
    render(
      <svg>
        <TextureDefs idPrefix="t" textures={[1]} />
      </svg>,
    );
    expect(document.getElementById('t-texture-1')).toHaveAttribute('width', '6');
    document.documentElement.setAttribute('data-theme', 'prueba');
    await waitFor(() => expect(document.getElementById('t-texture-1')).toHaveAttribute('width', '10'));
    expect(document.getElementById('t-texture-1')).toHaveAttribute('data-kind', 'dots');
    document.documentElement.removeAttribute('data-theme');
    await waitFor(() => expect(document.getElementById('t-texture-1')).toHaveAttribute('width', '6'));
  });

  it('un tipo desconocido se dibuja como líneas', async () => {
    const style = document.createElement('style');
    style.id = 'tema-prueba';
    style.textContent = `[data-theme="prueba"] { --ds-chart-texture-1-kind: ondas; }`;
    document.head.append(style);
    document.documentElement.setAttribute('data-theme', 'prueba');
    render(
      <svg>
        <TextureDefs idPrefix="t" textures={[1]} />
      </svg>,
    );
    await waitFor(() => expect(document.getElementById('t-texture-1')).toHaveAttribute('data-kind', 'lines'));
  });
});

describe('TextureSwatch', () => {
  it('es decorativa por defecto', () => {
    const { container } = render(<TextureSwatch texture={3} />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.getAttribute('class')).toContain('size-texture-swatch-size');
    expect(patterns(container)).toHaveLength(1);
    expect(container.querySelector('rect[fill]')?.getAttribute('fill')).toMatch(/^url\(#.+-texture-3\)$/);
  });

  it('con label es una imagen con nombre y puede llenar su contenedor', () => {
    render(<TextureSwatch texture={1} size="fill" label="Textura 1" className="extra" />);
    const img = screen.getByRole('img', { name: 'Textura 1' });
    expect(img.getAttribute('class')).toContain('w-full');
    expect(img.getAttribute('class')).toContain('extra');
  });

  it('la metadata describe TextureDefs', () => {
    expect(textureDefsMeta.colorRules.accent).toMatch(/Nunca/);
  });
});
