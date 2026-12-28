import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { IconButton } from '../IconButton/IconButton';

/** Tono del aviso: define el ícono y, en `danger`, que se anuncie como alerta. */
export type ToastTone = 'default' | 'success' | 'danger';

/** Acción dentro del aviso ("Deshacer", "Ver tarea"). */
export interface ToastAction {
  /** Texto del botón, un verbo corto: "Deshacer". */
  label: string;
  /** Se llama al pulsar. El aviso se cierra después. */
  onClick: () => void;
}

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Qué pasó, en pasado y corto: "Tarea completada", "No se pudo guardar". Obligatorio. */
  title: string;
  /** Detalle opcional: "Enviar propuesta a Nova Logística". */
  description?: ReactNode;
  /**
   * Tono. `danger` para errores: ícono `danger` y rol `alert` (se anuncia de inmediato).
   * Los demás usan rol `status` dentro de `ToastProvider`.
   * @default 'default'
   */
  tone?: ToastTone;
  /** Acción opcional, normalmente "Deshacer". */
  action?: ToastAction;
  /** Se llama al cerrar con el botón o con Escape. Sin ella no se muestra el botón de cerrar. */
  onDismiss?: () => void;
  /**
   * Nombre accesible del botón de cerrar.
   * @default 'Cerrar aviso'
   */
  closeLabel?: string;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

const icons = { default: Info, success: CircleCheck, danger: CircleAlert } as const;

/**
 * Aviso breve del resultado de una acción. Normalmente se muestra con `useToast()` dentro de `ToastProvider`;
 * el componente suelto sirve para documentación y pruebas.
 *
 * @example
 * const { toast } = useToast();
 * toast({ title: 'Tarea completada', description: 'Llamada de diagnóstico', tone: 'success', action: { label: 'Deshacer', onClick: deshacer } });
 */
export function Toast({
  title,
  description,
  tone = 'default',
  action,
  onDismiss,
  closeLabel = 'Cerrar aviso',
  className,
  onKeyDown,
  ref,
  ...rest
}: ToastProps) {
  const Icon = icons[tone];
  return (
    <div
      ref={ref}
      role={tone === 'danger' ? 'alert' : 'status'}
      aria-atomic="true"
      data-tone={tone}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.key === 'Escape' && onDismiss) {
          e.stopPropagation();
          onDismiss();
        }
      }}
      className={cx(
        'pointer-events-auto flex w-full items-start gap-toast-gap rounded-toast-radius border-(length:--ds-toast-border-width) border-solid border-toast-border bg-toast-background px-toast-padding-x py-toast-padding-y shadow-toast-shadow',
        'transition-all duration-(--ds-toast-transition-duration) ease-toast-transition-easing starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none',
        className,
      )}
      {...rest}
    >
      <Icon
        aria-hidden="true"
        className={cx(
          'size-toast-icon-size shrink-0 stroke-(length:--ds-toast-icon-stroke-width)',
          tone === 'danger' ? 'text-toast-icon-danger' : 'text-toast-icon',
        )}
      />
      <div className="min-w-0 flex-1 wrap-break-word">
        <p className="text-toast-title-typography text-toast-title-text">{title}</p>
        {description !== undefined && <p className="text-toast-description-typography text-toast-description-text">{description}</p>}
      </div>
      {action && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            action.onClick();
            onDismiss?.();
          }}
        >
          {action.label}
        </Button>
      )}
      {onDismiss && <IconButton icon={X} label={closeLabel} variant="ghost" size="sm" onClick={onDismiss} />}
    </div>
  );
}

/** Opciones de `toast()`. */
export interface ToastOptions extends Pick<ToastProps, 'title' | 'description' | 'tone' | 'action'> {
  /**
   * Milisegundos antes de cerrarse solo. `Infinity` lo deja hasta que se cierre a mano.
   * Por defecto, la `duration` del provider; los `danger` no se cierran solos.
   */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: string;
}

/** Lo que devuelve `useToast()`. */
export interface ToastApi {
  /** Muestra un aviso y devuelve su id. */
  toast: (options: ToastOptions) => string;
  /** Cierra un aviso por id. */
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Muestra avisos desde cualquier componente dentro de `ToastProvider`. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast() necesita un <ToastProvider> arriba en el árbol.');
  return api;
}

export interface ToastProviderProps {
  /** La aplicación o la vista. */
  children: ReactNode;
  /**
   * Milisegundos que dura un aviso. Se pausa mientras el mouse o el foco están sobre los avisos.
   * @default 5000
   */
  duration?: number;
  /**
   * Nombre de la región de avisos para lectores de pantalla.
   * @default 'Notificaciones'
   */
  label?: string;
  /**
   * Máximo de avisos visibles a la vez; los más antiguos se descartan.
   * @default 3
   */
  max?: number;
}

function ToastEntry({
  item,
  duration,
  paused,
  onDismiss,
}: {
  item: ToastItem;
  duration: number;
  paused: boolean;
  onDismiss: (id: string) => void;
}) {
  const ms = item.duration ?? (item.tone === 'danger' ? Infinity : duration);
  const remaining = useRef(ms);
  const dismiss = useCallback(() => onDismiss(item.id), [onDismiss, item.id]);
  useEffect(() => {
    if (paused || !Number.isFinite(ms)) return;
    const start = Date.now();
    const timer = setTimeout(dismiss, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - start;
    };
  }, [paused, ms, dismiss]);
  return (
    <li>
      <Toast title={item.title} description={item.description} tone={item.tone} action={item.action} onDismiss={dismiss} />
    </li>
  );
}

let counter = 0;

/**
 * Proveedor de avisos: muestra la pila en la esquina inferior derecha y da `useToast()` a sus hijos.
 * Ponlo una vez, cerca de la raíz de la app.
 *
 * @example
 * <ToastProvider><App /></ToastProvider>
 */
export function ToastProvider({ children, duration = 5000, label = 'Notificaciones', max = 3 }: ToastProviderProps) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const dismiss = useCallback((id: string) => {
    setItems((list) => list.filter((t) => t.id !== id));
    // Si el aviso que se cierra tenía el foco o el mouse, el navegador no siempre avisa con blur o
    // mouseleave al quitarlo del DOM: se revisa el estado real después.
    setTimeout(() => {
      const section = sectionRef.current;
      if (!section?.contains(document.activeElement)) setFocused(false);
      if (!section?.matches(':hover')) setHovered(false);
    }, 0);
  }, []);
  const toast = useCallback(
    (options: ToastOptions) => {
      const id = `toast-${++counter}`;
      setItems((list) => [...list, { ...options, id }].slice(-max));
      return id;
    },
    [max],
  );
  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);
  const paused = hovered || focused;
  return (
    <ToastContext.Provider value={api}>
      {children}
      <section
        ref={sectionRef}
        aria-label={label}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
        className="pointer-events-none fixed right-toast-offset bottom-toast-offset left-toast-offset z-50 sm:left-auto sm:w-full sm:max-w-(--ds-toast-max-width)"
      >
        <ol aria-live="polite" className="flex flex-col items-end gap-toast-stack-gap">
          {items.map((item) => (
            <ToastEntry key={item.id} item={item} duration={duration} paused={paused} onDismiss={dismiss} />
          ))}
        </ol>
      </section>
    </ToastContext.Provider>
  );
}
