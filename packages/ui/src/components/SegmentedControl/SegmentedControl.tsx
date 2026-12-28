import { useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';

/** Una opción del control segmentado. */
export interface SegmentedOption<T extends string = string> {
  /** Valor de la opción. */
  value: T;
  /** Texto visible, corto: "Este mes", "3 meses". */
  label: string;
  /** Si no se puede elegir. */
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  /** Entre 2 y 5 opciones excluyentes. */
  options: SegmentedOption<T>[];
  /** Valor elegido (controlado). */
  value?: T;
  /** Valor inicial si no es controlado. Por defecto, la primera opción habilitada. */
  defaultValue?: T;
  /** Se llama con el valor nuevo al elegir una opción. */
  onValueChange?: (value: T) => void;
  /** Nombre accesible del grupo ("Periodo"). Obligatorio. */
  'aria-label': string;
}

/** Índice de la siguiente opción habilitada en la dirección dada, con vuelta al inicio. */
export function nextEnabledIndex(options: { disabled?: boolean }[], from: number, step: 1 | -1): number {
  const n = options.length;
  for (let i = 1; i <= n; i++) {
    const idx = (((from + step * i) % n) + n) % n;
    if (!options[idx]!.disabled) return idx;
  }
  return from;
}

/**
 * Elige una opción entre pocas excluyentes, como el periodo de una gráfica.
 * Se comporta como un grupo de radios: Tab entra a la opción elegida y las flechas cambian la selección.
 *
 * @example
 * <SegmentedControl aria-label="Periodo" options={[{ value: 'mes', label: 'Este mes' }, { value: 'tri', label: '3 meses' }]} />
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: SegmentedControlProps<T>) {
  const firstEnabled = options.find((o) => !o.disabled)?.value;
  const [inner, setInner] = useState<T | undefined>(defaultValue ?? firstEnabled);
  const current = value !== undefined ? value : inner;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    if (value === undefined) setInner(option.value);
    if (option.value !== current) onValueChange?.(option.value);
    refs.current[index]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keys: Record<string, () => number> = {
      ArrowRight: () => nextEnabledIndex(options, index, 1),
      ArrowDown: () => nextEnabledIndex(options, index, 1),
      ArrowLeft: () => nextEnabledIndex(options, index, -1),
      ArrowUp: () => nextEnabledIndex(options, index, -1),
      Home: () => nextEnabledIndex(options, -1, 1),
      End: () => nextEnabledIndex(options, options.length, -1),
    };
    const target = keys[event.key];
    if (!target) return;
    event.preventDefault();
    select(target());
  };

  const selectedIndex = options.findIndex((o) => o.value === current);
  const tabIndexOf = (i: number) => (i === (selectedIndex >= 0 ? selectedIndex : options.findIndex((o) => !o.disabled)) ? 0 : -1);

  return (
    <div
      role="radiogroup"
      className={cx(
        'inline-flex max-w-full shrink-0 flex-wrap items-center gap-segmented-control-gap rounded-segmented-control-radius bg-segmented-control-background p-segmented-control-padding',
        className,
      )}
      {...rest}
    >
      {options.map((option, i) => {
        const checked = option.value === current;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[i] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={tabIndexOf(i)}
            disabled={option.disabled}
            onClick={() => select(i)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            className={cx(
              'inline-flex h-segmented-control-item-height cursor-pointer items-center justify-center whitespace-nowrap rounded-segmented-control-radius px-segmented-control-item-padding-x',
              'transition-colors duration-(--ds-duration-fast) ease-standard disabled:cursor-not-allowed disabled:opacity-(--ds-opacity-disabled)',
              checked
                ? 'bg-segmented-control-active-background text-segmented-control-active-typography text-segmented-control-active-text'
                : 'text-segmented-control-item-typography text-segmented-control-item-text enabled:hover:text-segmented-control-item-text-hover',
              focusRing,
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
