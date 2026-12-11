import { type HTMLAttributes } from 'react';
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
export declare function nextEnabledIndex(
  options: {
    disabled?: boolean;
  }[],
  from: number,
  step: 1 | -1,
): number;
/**
 * Elige una opción entre pocas excluyentes, como el periodo de una gráfica.
 * Se comporta como un grupo de radios: Tab entra a la opción elegida y las flechas cambian la selección.
 *
 * @example
 * <SegmentedControl aria-label="Periodo" options={[{ value: 'mes', label: 'Este mes' }, { value: 'tri', label: '3 meses' }]} />
 */
export declare function SegmentedControl<T extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  className,
  ...rest
}: SegmentedControlProps<T>): import('react').JSX.Element;
