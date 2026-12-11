import { useId, type HTMLAttributes, type LiHTMLAttributes, type ReactNode, type Ref } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';
import { IconButton } from '../IconButton/IconButton';
import { TaskCheck, type TaskStatus } from '../TaskCheck/TaskCheck';

/** Acción de la fila: un botón circular con ícono (llamar, abrir propuesta, escribir). */
export interface TaskRowAction {
  /** Ícono de `lucide-react` que dice el canal o documento: `Phone`, `FileText`, `MessageCircle`, `Search`. */
  icon: LucideIcon;
  /** Nombre accesible y tooltip, con el objeto: "Llamar a Pago Claro", "Abrir propuesta de Nova Logística". */
  label: string;
  /** Se llama al pulsar el botón. */
  onClick?: () => void;
}

export interface TaskRowProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title'> {
  /** Título de la tarea, empezando con verbo: "Enviar propuesta a Nova Logística". Obligatorio. */
  title: string;
  /** Línea secundaria: tipo · empresa o monto ("Propuesta · $120,000", "WhatsApp · Clínica Vértice"). */
  meta?: ReactNode;
  /** Fecha u hora relativa, corta: "Ayer", "Hace 3 días", "11:30", "Hoy", "Lun 18". */
  due?: string;
  /**
   * Resalta `due` en `text` (las tareas de hoy: "11:30", "Hoy"). Las demás van en `text-muted`.
   * @default false
   */
  dueEmphasis?: boolean;
  /**
   * Estado: `pending`, `overdue` o `done`. En `done` el título se tacha, la fecha cambia por `doneLabel`
   * y la acción pierde su fondo.
   * @default 'pending'
   */
  status?: TaskStatus;
  /** Se llama al marcar (`true`) o desmarcar (`false`) la tarea. El padre actualiza `status`. */
  onDoneChange?: (done: boolean) => void;
  /**
   * Texto que reemplaza la fecha cuando la tarea está hecha.
   * @default 'Hecha'
   */
  doneLabel?: string;
  /** Botón circular al final de la fila. */
  action?: TaskRowAction;
  /** Referencia al `<li>`. */
  ref?: Ref<HTMLLIElement>;
}

/**
 * Fila de una tarea: check circular, título, metadatos, fecha y una acción.
 * Va siempre dentro de `TaskGroup` (es un `<li>`).
 *
 * @example
 * <TaskRow title="Llamada de diagnóstico" meta="Llamada · Pago Claro" due="11:30" dueEmphasis
 *   action={{ icon: Phone, label: 'Llamar a Pago Claro' }} onDoneChange={complete} />
 */
export function TaskRow({
  title,
  meta,
  due,
  dueEmphasis = false,
  status = 'pending',
  onDoneChange,
  doneLabel = 'Hecha',
  action,
  className,
  ref,
  ...rest
}: TaskRowProps) {
  const done = status === 'done';
  const dueText = done ? doneLabel : due;
  return (
    <li
      ref={ref}
      data-status={status}
      className={cx(
        'flex items-center gap-task-row-gap rounded-task-row-radius px-task-row-padding-x py-task-row-padding-y',
        'transition-colors duration-(--ds-task-row-transition-duration) ease-standard hover:bg-task-row-background-hover',
        className,
      )}
      {...rest}
    >
      <TaskCheck task={title} status={status} onDoneChange={onDoneChange} />
      <div className="min-w-0 flex-1">
        <p
          title={title}
          className={cx(
            'truncate text-task-row-title-typography',
            done ? 'text-task-row-title-done-text line-through' : 'text-task-row-title-text',
          )}
        >
          {title}
        </p>
        {meta !== undefined && <p className="truncate text-task-row-meta-typography text-task-row-meta-text">{meta}</p>}
      </div>
      {dueText !== undefined && (
        <span
          className={cx(
            'shrink-0 whitespace-nowrap text-task-row-due-typography',
            dueEmphasis && !done ? 'text-task-row-due-emphasis-text' : 'text-task-row-due-text',
          )}
        >
          {dueText}
        </span>
      )}
      {action && <IconButton icon={action.icon} label={action.label} onClick={action.onClick} variant={done ? 'ghost' : 'secondary'} />}
    </li>
  );
}

/** Tipo de grupo: define el marcador junto a la etiqueta. */
export type TaskGroupTone = 'overdue' | 'today' | 'upcoming';

export interface TaskGroupProps extends HTMLAttributes<HTMLElement> {
  /** Encabezado del grupo: "Vencidas", "Hoy", "Lunes 18". Obligatorio. */
  label: string;
  /**
   * Marcador del encabezado.
   * - `overdue`: punto `danger`. El único lugar del widget donde se marca lo vencido.
   * - `today`: punto relleno en `text`.
   * - `upcoming`: anillo hueco, para días futuros.
   * @default 'upcoming'
   */
  tone?: TaskGroupTone;
  /**
   * Nivel del encabezado del grupo.
   * @default 3
   */
  headingLevel?: 2 | 3 | 4 | 5;
  /** Las filas: uno o más `TaskRow`. */
  children: ReactNode;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLElement>;
}

const markers: Record<TaskGroupTone, string> = {
  overdue: 'bg-task-group-marker-overdue',
  today: 'bg-task-group-marker-today',
  upcoming: 'border-solid border-(length:--ds-task-group-marker-ring-width) border-task-group-marker-upcoming',
};

/**
 * Grupo de tareas con encabezado y marcador (Vencidas, Hoy, Lunes 18). Contiene `TaskRow`.
 *
 * @example
 * <TaskGroup label="Vencidas" tone="overdue">
 *   <TaskRow title="Enviar propuesta a Nova Logística" meta="Propuesta · $120,000" due="Ayer" status="overdue" />
 * </TaskGroup>
 */
export function TaskGroup({ label, tone = 'upcoming', headingLevel = 3, className, children, ref, ...rest }: TaskGroupProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as 'h3';
  return (
    <section ref={ref} aria-labelledby={id} data-tone={tone} className={className} {...rest}>
      <Heading
        id={id}
        className="flex items-center gap-task-group-gap px-task-group-padding-x pt-task-group-padding-top pb-task-group-padding-bottom text-task-group-label-typography text-task-group-label-text"
      >
        <span aria-hidden="true" className={cx('size-task-group-marker-size shrink-0 rounded-pill', markers[tone])} />
        {label}
      </Heading>
      <ul className="flex flex-col">{children}</ul>
    </section>
  );
}
