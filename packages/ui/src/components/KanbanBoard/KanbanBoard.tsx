import {
  useEffect,
  useId,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';
import { Avatar } from '../Avatar/Avatar';
import { SignalBadge } from '../SignalBadge/SignalBadge';

/** Formatea un monto en pesos (o la moneda indicada) para México, sin decimales: "$120,000". */
export function formatAmount(amount: number, currency = 'MXN'): string {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}

export interface DealCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Nombre de la oportunidad ("Rediseño de sitio web"). Obligatorio. */
  title: string;
  /** Empresa ("Nova Logística"). Obligatorio. */
  company: string;
  /** Monto estimado, como número. Se muestra con `formatAmount`. */
  amount?: number;
  /**
   * Moneda ISO 4217 del monto.
   * @default 'MXN'
   */
  currency?: string;
  /** Próximo paso, en infinitivo ("Enviar propuesta"). */
  nextStep?: string;
  /** Cuándo vence el próximo paso ("Ayer", "Lun 18"). */
  due?: string;
  /**
   * El próximo paso venció: la fecha usa `danger`, el único color de la tarjeta además del accent de la señal.
   * @default false
   */
  overdue?: boolean;
  /** Nombre de la persona responsable; se muestra su `Avatar`. */
  owner?: string;
  /** Señal de compra ("Levantó ronda"). Usa accent: máximo una por tarjeta. */
  signal?: string;
  /** Al abrir la oportunidad (clic o Enter en el título). Si existe, el título es un botón que cubre la tarjeta. */
  onOpen?: () => void;
  /** Id de un texto que describe el botón del título (por ejemplo, las instrucciones para moverla). */
  openDescribedBy?: string;
  /** Referencia al `<article>`. */
  ref?: Ref<HTMLElement>;
}

/**
 * Tarjeta de una oportunidad: nombre, empresa, monto, próximo paso, responsable y señal de compra.
 * Se usa dentro de `KanbanBoard`, aunque también funciona sola.
 *
 * @example
 * <DealCard title="Rediseño de sitio web" company="Nova Logística" amount={120000} nextStep="Enviar propuesta" due="Ayer" overdue owner="Ana Torres" />
 */
export function DealCard({
  title,
  company,
  amount,
  currency = 'MXN',
  nextStep,
  due,
  overdue = false,
  owner,
  signal,
  onOpen,
  openDescribedBy,
  className,
  ref,
  ...rest
}: DealCardProps) {
  const titleClass = 'text-start text-deal-card-title-typography text-deal-card-title-text';
  return (
    <article
      ref={ref}
      className={cx(
        'relative flex flex-col wrap-break-word gap-deal-card-gap rounded-deal-card-radius bg-deal-card-background p-deal-card-padding',
        onOpen && 'cursor-pointer',
        className,
      )}
      {...rest}
    >
      <div className="min-w-0">
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            aria-describedby={openDescribedBy}
            className={cx(
              titleClass,
              'cursor-pointer outline-none after:absolute after:inset-0 after:rounded-deal-card-radius',
              'focus-visible:after:outline-solid focus-visible:after:outline-(length:--ds-border-width-focus) focus-visible:after:outline-offset-(--ds-border-focus-offset) focus-visible:after:outline-focus-ring',
            )}
          >
            {title}
          </button>
        ) : (
          <p className={titleClass}>{title}</p>
        )}
        <p className="truncate text-deal-card-company-typography text-deal-card-company-text">{company}</p>
      </div>
      {signal !== undefined && (
        <div>
          <SignalBadge>{signal}</SignalBadge>
        </div>
      )}
      {(nextStep !== undefined || due !== undefined) && (
        <p className="text-deal-card-due-typography text-deal-card-due-text">
          {nextStep}
          {nextStep !== undefined && due !== undefined && ' · '}
          {due !== undefined && (
            <span className={cx(overdue && 'text-deal-card-due-overdue-text')}>{overdue ? `Vencido: ${due}` : due}</span>
          )}
        </p>
      )}
      {(amount !== undefined || owner !== undefined) && (
        <div className="flex items-center justify-between gap-2">
          {amount !== undefined ? (
            <span className="min-w-0 text-deal-card-amount-typography text-deal-card-amount-text tabular-nums">
              {formatAmount(amount, currency)}
            </span>
          ) : (
            <span />
          )}
          {owner !== undefined && <Avatar name={owner} />}
        </div>
      )}
    </article>
  );
}

/** Columna del tablero: una etapa de venta. */
export interface KanbanColumn {
  /** Id de la etapa ("propuesta"). */
  id: string;
  /** Nombre visible ("Propuesta"). */
  title: string;
}

/** Oportunidad del tablero: las props de `DealCard` más su id y su etapa. */
export interface KanbanDeal extends Pick<
  DealCardProps,
  'title' | 'company' | 'amount' | 'currency' | 'nextStep' | 'due' | 'overdue' | 'owner' | 'signal'
> {
  /** Id único de la oportunidad. */
  id: string;
  /** Id de la columna (etapa) donde está. */
  stageId: string;
}

export interface KanbanBoardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Nombre accesible del tablero ("Oportunidades por etapa"). Obligatorio. */
  label: string;
  /** Columnas en orden. Obligatorio. */
  columns: KanbanColumn[];
  /** Oportunidades; cada una aparece en la columna de su `stageId`. Obligatorio. */
  deals: KanbanDeal[];
  /**
   * Se llama al mover una oportunidad a otra etapa (arrastrar y soltar, o Alt + flechas con el teclado).
   * El padre actualiza `deals`. Sin esta prop el tablero es de solo lectura.
   */
  onMoveDeal?: (dealId: string, toStageId: string) => void;
  /** Se llama al abrir una oportunidad (clic o Enter en su título). */
  onOpenDeal?: (dealId: string) => void;
  /**
   * Texto de una columna sin oportunidades.
   * @default 'Sin oportunidades'
   */
  emptyColumnLabel?: string;
  /**
   * Texto bajo el título de cada columna. Por defecto: conteo y suma de montos ("3 · $245,000").
   */
  columnMeta?: (column: KanbanColumn, deals: KanbanDeal[]) => ReactNode;
  /**
   * Instrucción para mover con el teclado (se anuncia al enfocar una tarjeta).
   * @default 'Alt + flecha izquierda o derecha para cambiar de etapa.'
   */
  moveInstructions?: string;
  /** Mensaje que se anuncia al mover. Por defecto: "Nova Logística pasó a Propuesta.". */
  moveAnnouncement?: (deal: KanbanDeal, column: KanbanColumn) => string;
  /** Referencia al contenedor con scroll. */
  ref?: Ref<HTMLDivElement>;
}

const defaultMeta = (_: KanbanColumn, deals: KanbanDeal[]) => {
  const total = deals.reduce((sum, d) => sum + (d.amount ?? 0), 0);
  return total > 0 ? `${deals.length} · ${formatAmount(total, deals[0]?.currency)}` : `${deals.length}`;
};

/**
 * Tablero de oportunidades por etapa. Las tarjetas se mueven arrastrando o con Alt + flechas;
 * el cambio se anuncia a lectores de pantalla. En pantallas angostas el tablero se desplaza en horizontal.
 *
 * @example
 * <KanbanBoard label="Oportunidades por etapa" columns={etapas} deals={oportunidades}
 *   onMoveDeal={(id, etapa) => mover(id, etapa)} onOpenDeal={abrir} />
 */
export function KanbanBoard({
  label,
  columns,
  deals,
  onMoveDeal,
  onOpenDeal,
  emptyColumnLabel = 'Sin oportunidades',
  columnMeta = defaultMeta,
  moveInstructions = 'Alt + flecha izquierda o derecha para cambiar de etapa.',
  moveAnnouncement = (deal, column) => `${deal.company} pasó a ${column.title}.`,
  className,
  ref,
  ...rest
}: KanbanBoardProps) {
  const baseId = useId();
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const focusDeal = useRef<string | null>(null);
  const movable = Boolean(onMoveDeal);
  const interactive = movable || Boolean(onOpenDeal);

  // Tras mover con el teclado la tarjeta se monta en otra columna: se le devuelve el foco.
  useEffect(() => {
    if (!focusDeal.current) return;
    boardRef.current?.querySelector<HTMLButtonElement>(`[data-deal-id="${CSS.escape(focusDeal.current)}"] button`)?.focus();
    focusDeal.current = null;
  }, [deals]);

  const move = (deal: KanbanDeal, toIndex: number) => {
    const column = columns[toIndex];
    if (!column || column.id === deal.stageId || !onMoveDeal) return;
    onMoveDeal(deal.id, column.id);
    setAnnouncement(moveAnnouncement(deal, column));
  };

  const onCardKeyDown = (deal: KanbanDeal, event: KeyboardEvent) => {
    if (!movable || !event.altKey || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return;
    event.preventDefault();
    const from = columns.findIndex((c) => c.id === deal.stageId);
    move(deal, from + (event.key === 'ArrowRight' ? 1 : -1));
    focusDeal.current = deal.id;
  };

  const onDrop = (columnIndex: number, event: DragEvent) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || dragging;
    const deal = deals.find((d) => d.id === id);
    if (deal) move(deal, columnIndex);
    setDragging(null);
    setOver(null);
  };

  const setRefs = (node: HTMLDivElement | null) => {
    boardRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <div
      ref={setRefs}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={cx('w-full overflow-x-auto', focusRing, className)}
      {...rest}
    >
      {movable && (
        <p id={`${baseId}-help`} className="sr-only">
          {moveInstructions}
        </p>
      )}
      <p role="status" className="sr-only">
        {announcement}
      </p>
      <div className="flex w-max items-start gap-kanban-board-gap">
        {columns.map((column, columnIndex) => {
          const columnDeals = deals.filter((d) => d.stageId === column.id);
          const titleId = `${baseId}-col-${columnIndex}`;
          return (
            <section
              key={column.id}
              aria-labelledby={titleId}
              data-column={column.id}
              data-over={over === column.id || undefined}
              onDragOver={
                movable
                  ? (e) => {
                      e.preventDefault();
                      setOver(column.id);
                    }
                  : undefined
              }
              onDragLeave={movable ? () => setOver((o) => (o === column.id ? null : o)) : undefined}
              onDrop={movable ? (e) => onDrop(columnIndex, e) : undefined}
              className={cx(
                'flex w-kanban-board-column-width shrink-0 flex-col gap-kanban-board-column-gap rounded-(--ds-kanban-board-column-radius) p-kanban-board-column-padding',
                'transition-colors duration-(--ds-duration-fast) ease-standard',
                over === column.id ? 'bg-kanban-board-drop-background' : 'bg-kanban-board-column-background',
              )}
            >
              <header className="px-kanban-board-header-padding-x py-kanban-board-header-padding-y">
                <h3 id={titleId} className="text-kanban-board-header-title-typography text-kanban-board-header-title-text">
                  {column.title}
                </h3>
                <p className="text-kanban-board-header-meta-typography text-kanban-board-header-meta-text tabular-nums">
                  {columnMeta(column, columnDeals)}
                </p>
              </header>
              {columnDeals.length === 0 ? (
                <p className="py-kanban-board-empty-padding-y text-center text-kanban-board-empty-typography text-kanban-board-empty-text">
                  {emptyColumnLabel}
                </p>
              ) : (
                <ul className="flex flex-col gap-kanban-board-column-gap">
                  {columnDeals.map((full) => {
                    const { id, stageId, ...deal } = full;
                    return (
                      <li
                        key={id}
                        data-deal-id={id}
                        data-stage={stageId}
                        draggable={movable || undefined}
                        onDragStart={
                          movable
                            ? (e) => {
                                e.dataTransfer.setData('text/plain', id);
                                e.dataTransfer.effectAllowed = 'move';
                                setDragging(id);
                              }
                            : undefined
                        }
                        onDragEnd={
                          movable
                            ? () => {
                                setDragging(null);
                                setOver(null);
                              }
                            : undefined
                        }
                        onKeyDown={(e) => onCardKeyDown(full, e)}
                        className={cx(movable && 'cursor-grab', dragging === id && 'opacity-(--ds-deal-card-dragging-opacity)')}
                      >
                        <DealCard
                          {...deal}
                          openDescribedBy={movable ? `${baseId}-help` : undefined}
                          onOpen={interactive ? () => onOpenDeal?.(id) : undefined}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
