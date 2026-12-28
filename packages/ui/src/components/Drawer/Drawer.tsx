import { useEffect, useId, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react';
import { X } from 'lucide-react';
import { cx } from '../../utils/cx';
import { IconButton } from '../IconButton/IconButton';

export interface DrawerProps {
  /** Si el panel está abierto. Controlado por el padre. Obligatorio. */
  open: boolean;
  /** Se llama con `false` al cerrar: botón de cerrar, Escape o clic fuera del panel. Obligatorio. */
  onOpenChange: (open: boolean) => void;
  /** Título del panel ("Nova Logística", "Nueva oportunidad"). Es su nombre accesible. Obligatorio. */
  title: string;
  /** Texto bajo el título ("Logística · Monterrey"). Se anuncia como descripción. */
  description?: ReactNode;
  /** Contenido del panel. Se desplaza si no cabe. */
  children: ReactNode;
  /** Acciones al pie: `Button` secondary "Cancelar" y primary "Guardar". */
  footer?: ReactNode;
  /**
   * Nombre accesible del botón de cerrar.
   * @default 'Cerrar'
   */
  closeLabel?: string;
  /**
   * Cerrar al hacer clic en el velo, fuera del panel.
   * @default true
   */
  closeOnScrimClick?: boolean;
  /**
   * Borde de la pantalla desde el que sale el panel.
   * - `end`: derecha (en escritura de izquierda a derecha); detalle de un registro, formularios.
   * - `start`: izquierda; navegación en pantallas angostas (AppShell).
   * @default 'end'
   */
  side?: 'start' | 'end';
  /** Clases del panel. */
  className?: string;
}

/**
 * Panel lateral modal para ver o editar un registro sin salir de la vista (detalle de una empresa,
 * formulario de oportunidad). Atrapa el foco, cierra con Escape y devuelve el foco al cerrar.
 *
 * @example
 * <Drawer open={abierto} onOpenChange={setAbierto} title="Nova Logística" description="Logística · Monterrey"
 *   footer={<Button onClick={guardar}>Guardar</Button>}>
 *   …
 * </Drawer>
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  closeLabel = 'Cerrar',
  closeOnScrimClick = true,
  side = 'end',
  className,
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Escape: el padre decide; el diálogo no se cierra solo.
  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    onOpenChange(false);
  };
  // Un clic cuyo objetivo es el <dialog> mismo cae en el velo (el panel ocupa todo su interior).
  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (closeOnScrimClick && event.target === event.currentTarget) onOpenChange(false);
  };

  return (
    <dialog
      ref={ref}
      data-side={side}
      aria-labelledby={titleId}
      aria-describedby={description !== undefined ? descriptionId : undefined}
      onCancel={onCancel}
      // Si el navegador lo cierra por su cuenta (segundo Escape seguido), se sincroniza el estado.
      onClose={() => {
        if (open) onOpenChange(false);
      }}
      onClick={onClick}
      onKeyDown={(event) => {
        // Escape se maneja aquí además de en cancel: así se comporta igual con eventos sintéticos.
        if (event.key === 'Escape') {
          event.preventDefault();
          onOpenChange(false);
        }
      }}
      className={cx(
        'fixed inset-drawer-offset my-0 h-auto max-h-none w-auto max-w-(--ds-drawer-width) overflow-hidden p-0',
        side === 'end' ? 'mr-0 ml-auto starting:open:translate-x-full' : 'mr-auto ml-0 starting:open:-translate-x-full',
        'rounded-drawer-radius border-0 bg-drawer-background text-text shadow-drawer-shadow',
        'backdrop:bg-drawer-scrim',
        'transition-transform duration-(--ds-drawer-transition-duration) ease-drawer-transition-easing motion-reduce:transition-none',
        className,
      )}
    >
      <div className="flex h-full flex-col p-drawer-padding">
        <header className="flex items-start justify-between gap-drawer-gap px-drawer-header-padding-x py-drawer-header-padding-y">
          <div className="min-w-0 wrap-break-word">
            <h2 id={titleId} className="text-drawer-title-typography text-drawer-title-text">
              {title}
            </h2>
            {description !== undefined && (
              <p id={descriptionId} className="text-drawer-description-typography text-drawer-description-text">
                {description}
              </p>
            )}
          </div>
          <IconButton icon={X} label={closeLabel} variant="ghost" size="sm" onClick={() => onOpenChange(false)} />
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-drawer-body-padding-x py-drawer-body-padding-y">{children}</div>
        {footer !== undefined && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t-(length:--ds-drawer-footer-border-width) border-solid border-drawer-footer-border px-drawer-header-padding-x pt-drawer-header-padding-y pb-drawer-body-padding-y">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}
