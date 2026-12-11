import { useId, useRef, type SVGAttributes } from 'react';
import { runtimeTokens, type RuntimeTokenName } from '@dashces/tokens/runtime';
import { cx } from '../../utils/cx';
import { toNumber, useRuntimeTokens } from '../../internal/chart';

/** Forma de una textura. */
export type TextureKind = 'lines' | 'crosshatch' | 'dots';

/**
 * Número de texturas que define el sistema (`chart.texture.1` … `chart.texture.N`).
 * Las gráficas distinguen como máximo esta cantidad de categorías.
 */
export const textureCount = Object.keys(runtimeTokens).filter((k) => /^chart\.texture\.\d+\.kind$/.test(k)).length;

/**
 * Textura (1 … `textureCount`) que le toca al elemento `index` (0 …) de una serie.
 * Si hay más elementos que texturas, se repiten en orden; evítalo agrupando en "Otros".
 */
export const textureFor = (index: number): number => (((index % textureCount) + textureCount) % textureCount) + 1;

/** Id del `<pattern>` de la textura `texture` dentro de unos `TextureDefs` con `idPrefix`. */
export const textureId = (idPrefix: string, texture: number): string => `${idPrefix}-texture-${texture}`;

/** Valor de `fill` que pinta con la textura: `url(#…)`. */
export const textureFill = (idPrefix: string, texture: number): string => `url(#${textureId(idPrefix, texture)})`;

// Clases de color por textura (Tailwind necesita los nombres completos).
// La prueba de TextureDefs comprueba que cubren todas las texturas de los tokens.
export const textureClasses = [
  { base: 'fill-chart-texture-1-base', stroke: 'stroke-chart-texture-1-ink', fill: 'fill-chart-texture-1-ink' },
  { base: 'fill-chart-texture-2-base', stroke: 'stroke-chart-texture-2-ink', fill: 'fill-chart-texture-2-ink' },
  { base: 'fill-chart-texture-3-base', stroke: 'stroke-chart-texture-3-ink', fill: 'fill-chart-texture-3-ink' },
  { base: 'fill-chart-texture-4-base', stroke: 'stroke-chart-texture-4-ink', fill: 'fill-chart-texture-4-ink' },
  { base: 'fill-chart-texture-5-base', stroke: 'stroke-chart-texture-5-ink', fill: 'fill-chart-texture-5-ink' },
  { base: 'fill-chart-texture-6-base', stroke: 'stroke-chart-texture-6-ink', fill: 'fill-chart-texture-6-ink' },
  { base: 'fill-chart-texture-7-base', stroke: 'stroke-chart-texture-7-ink', fill: 'fill-chart-texture-7-ink' },
] as const;

const ALL = Array.from({ length: textureCount }, (_, i) => i + 1);
const PARTS = ['kind', 'spacing', 'stroke-width', 'angle', 'dot-radius'] as const;
// Nombres de los tokens de geometría de todas las texturas (los que existan).
const GEOMETRY_TOKENS = ALL.flatMap((n) => PARTS.map((p) => `chart.texture.${n}.${p}`)).filter(
  (k): k is RuntimeTokenName => k in runtimeTokens,
);

/** Geometría resuelta de una textura, en unidades del SVG. */
export interface TextureGeometry {
  kind: TextureKind;
  spacing: number;
  strokeWidth: number;
  /** Dirección de las líneas en grados, sentido antihorario (0 = horizontales). */
  angle: number;
  dotRadius: number;
}

function geometryOf(values: Record<string, string>, n: number): TextureGeometry {
  const get = (p: (typeof PARTS)[number]) => values[`chart.texture.${n}.${p}`] ?? '';
  const kind = get('kind');
  return {
    kind: kind === 'crosshatch' || kind === 'dots' ? kind : 'lines',
    spacing: toNumber(get('spacing')),
    strokeWidth: toNumber(get('stroke-width')),
    angle: toNumber(get('angle')),
    dotRadius: toNumber(get('dot-radius')),
  };
}

function TexturePattern({ id, texture, geometry }: { id: string; texture: number; geometry: TextureGeometry }) {
  const { kind, spacing: s, strokeWidth, angle, dotRadius } = geometry;
  const cls = textureClasses[texture - 1]!;
  const mid = s / 2;
  return (
    <pattern
      id={id}
      data-texture={texture}
      data-kind={kind}
      width={s}
      height={s}
      patternUnits="userSpaceOnUse"
      patternTransform={angle ? `rotate(${-angle})` : undefined}
    >
      <rect width={s} height={s} className={cls.base} />
      {kind !== 'dots' && <line x1={0} y1={mid} x2={s} y2={mid} strokeWidth={strokeWidth} className={cls.stroke} />}
      {kind === 'crosshatch' && <line x1={mid} y1={0} x2={mid} y2={s} strokeWidth={strokeWidth} className={cls.stroke} />}
      {kind === 'dots' && <circle cx={mid} cy={mid} r={dotRadius} className={cls.fill} />}
    </pattern>
  );
}

export interface TextureDefsProps extends Omit<SVGAttributes<SVGDefsElement>, 'children'> {
  /**
   * Prefijo de los ids de los `<pattern>`. Debe ser único en la página: usa `useId()`.
   * Cada textura queda en `textureId(idPrefix, n)`; píntala con `fill={textureFill(idPrefix, n)}`.
   */
  idPrefix: string;
  /**
   * Texturas a definir (1 … `textureCount`).
   * @default todas
   */
  textures?: readonly number[];
}

/**
 * Definiciones SVG (`<defs>` con un `<pattern>` por textura) armadas solo con tokens:
 * tinta y fondo de `chart.texture.N.ink/base`, y forma, separación, grosor y ángulo de
 * `chart.texture.N.*`, leídos del tema activo. Va dentro de un `<svg>`.
 *
 * @example
 * const id = useId();
 * <svg>
 *   <TextureDefs idPrefix={id} />
 *   <rect width={40} height={40} fill={textureFill(id, 1)} />
 * </svg>
 */
export function TextureDefs({ idPrefix, textures = ALL, ...rest }: TextureDefsProps) {
  const ref = useRef<SVGDefsElement>(null);
  const values = useRuntimeTokens(ref, GEOMETRY_TOKENS);
  const valid = textures.filter((n) => Number.isInteger(n) && n >= 1 && n <= textureCount);
  return (
    <defs ref={ref} {...rest}>
      {valid.map((n) => (
        <TexturePattern key={n} id={textureId(idPrefix, n)} texture={n} geometry={geometryOf(values, n)} />
      ))}
    </defs>
  );
}

export interface TextureSwatchProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  /** Textura a mostrar (1 … `textureCount`). Para el elemento `i` de una serie usa `textureFor(i)`. Obligatorio. */
  texture: number;
  /**
   * Tamaño.
   * - `sm`: 14 × 14 con radio de muestra; para leyendas.
   * - `fill`: ancho completo; el alto se lo da `className` (`h-32`). Para fundamentos o vistas previas.
   * @default 'sm'
   */
  size?: 'sm' | 'fill';
  /**
   * Nombre accesible. Sin él, la muestra es decorativa (`aria-hidden`), que es lo correcto
   * cuando el texto de al lado ya nombra la categoría.
   */
  label?: string;
}

/**
 * Muestra de una textura de gráfica. En una leyenda repite la textura de la rebanada o
 * etapa para unir el texto con la gráfica.
 *
 * @example
 * <TextureSwatch texture={textureFor(0)} /> Contacto directo
 */
export function TextureSwatch({ texture, size = 'sm', label, className, ...rest }: TextureSwatchProps) {
  const id = useId();
  return (
    <svg
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cx('shrink-0', size === 'sm' ? 'size-texture-swatch-size rounded-texture-swatch-radius' : 'block w-full', className)}
      {...rest}
    >
      <TextureDefs idPrefix={id} textures={[texture]} />
      <rect className="size-full" fill={textureFill(id, texture)} />
    </svg>
  );
}
