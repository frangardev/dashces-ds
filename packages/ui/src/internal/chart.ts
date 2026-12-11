// Utilidades internas de las gráficas.
//
// La geometría de un SVG (tamaño de un <pattern>, grosor mínimo de una etapa…)
// no puede ir en clases: se lee de las variables CSS del tema activo. Si la
// variable no existe (render en servidor, pruebas sin CSS), se usa el valor del
// tema por defecto que trae @dashces/tokens/runtime.
import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import { runtimeTokens, type RuntimeTokenName } from '@dashces/tokens/runtime';

// ---------- cambio de tema ----------
// Un solo MutationObserver para todas las gráficas: avisa cuando cambia
// data-theme en cualquier elemento del documento.
const listeners = new Set<() => void>();
let themeVersion = 0;
let observer: MutationObserver | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!observer) {
    observer = new MutationObserver(() => {
      themeVersion += 1;
      for (const l of listeners) l();
    });
    observer.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] });
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      observer?.disconnect();
      observer = null;
    }
  };
}

/** Número que cambia cada vez que cambia `data-theme` en el documento. */
export function useThemeVersion(): number {
  return useSyncExternalStore(
    subscribe,
    () => themeVersion,
    () => 0,
  );
}

// ---------- lectura de tokens ----------
/** Valor vivo de un token en `el` (según su tema), o el del tema por defecto. */
export function readToken(el: Element | null, name: RuntimeTokenName): string {
  const token = runtimeTokens[name];
  const live = el ? getComputedStyle(el).getPropertyValue(token.cssVar).trim() : '';
  return live || token.value;
}

/** Valor numérico de un token: "20px" → 20, "0.6" → 0.6. */
export const toNumber = (value: string): number => {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
};

const sameValues = (a: Record<string, string>, b: Record<string, string>) => Object.keys(a).every((k) => a[k] === b[k]);

/**
 * Lee varios tokens del tema activo en el elemento de `ref`. Empieza con los
 * valores del tema por defecto y se actualiza al montar y al cambiar de tema.
 * `names` debe ser estable (una constante del módulo).
 */
export function useRuntimeTokens<N extends RuntimeTokenName>(ref: RefObject<Element | null>, names: readonly N[]): Record<N, string> {
  const version = useThemeVersion();
  const [values, setValues] = useState(() => Object.fromEntries(names.map((n) => [n, runtimeTokens[n].value])) as Record<N, string>);
  useLayoutEffect(() => {
    const next = Object.fromEntries(names.map((n) => [n, readToken(ref.current, n)])) as Record<N, string>;
    setValues((prev) => (sameValues(prev, next) ? prev : next));
  }, [ref, names, version]);
  return values;
}

// ---------- tamaño ----------
export interface Size {
  width: number;
  height: number;
}

/** Tamaño del elemento de `ref`, actualizado con ResizeObserver. */
export function useElementSize(ref: RefObject<Element | null>): Size {
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setSize((prev) => (prev.width === r.width && prev.height === r.height ? prev : { width: r.width, height: r.height }));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// ---------- formatos (español de México) ----------
const numberFormat = new Intl.NumberFormat('es-MX');
const percentFormat = new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 0 });

/** 1240 → "1,240". */
export const formatNumber = (n: number): string => numberFormat.format(n);
/** 0.391 → "39%". `null` (sin dato) → "—". */
export const formatPercent = (ratio: number | null): string => (ratio === null ? '—' : percentFormat.format(ratio));
