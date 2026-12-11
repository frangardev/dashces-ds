import {
  createContext,
  useContext,
  useId,
  useState,
  type ElementType,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';
import { formatCount } from '../FilterTabs/FilterTabs';

/** Un destino de la navegación. */
export interface SidebarItem {
  /** Identificador único; se compara con `currentId`. */
  id: string;
  /** Nombre del destino ("Inicio", "Empresas", "Oportunidades"). */
  label: string;
  /** Ícono de `lucide-react` (Home, Building2, Handshake…). Obligatorio: la barra colapsada solo muestra íconos. */
  icon: LucideIcon;
  /** Dirección del enlace. Sin `href`, el ítem es un botón y la navegación la hace `onNavigate`. */
  href?: string;
  /** Conteo junto al nombre (tareas pendientes, leads nuevos). Se oculta al colapsar. */
  count?: number;
}

/** Grupo de destinos, con título opcional ("Ventas", "Ajustes"). */
export interface SidebarSection {
  /** Identificador único del grupo. */
  id: string;
  /** Título del grupo. Se oculta al colapsar. */
  label?: string;
  /** Destinos del grupo. */
  items: SidebarItem[];
}

/** Dónde está la barra: fija junto al contenido o dentro del menú de pantallas angostas. */
type Placement = 'fixed' | 'drawer';
interface PlacementContextValue {
  placement: Placement;
  /** AppShell cierra el menú al navegar. */
  onNavigate?: () => void;
}
const PlacementContext = createContext<PlacementContextValue>({ placement: 'fixed' });

/** Uso interno de AppShell: muestra la barra dentro del menú de pantallas angostas. */
export const SidebarPlacementProvider = PlacementContext.Provider;

export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Grupos de destinos, en orden. Obligatorio. */
  sections: SidebarSection[];
  /** `id` del destino de la página actual: se marca y se anuncia con `aria-current="page"`. */
  currentId?: string;
  /** Se llama al elegir un destino, con el ítem. Con `href`, el enlace navega igual. */
  onNavigate?: (item: SidebarItem, event: MouseEvent<HTMLElement>) => void;
  /** Marca arriba: `logo` siempre visible y `name` que se oculta al colapsar. */
  brand?: { name: string; logo: ReactNode };
  /** Pie (usuario actual, ayuda). Puede ser una función que recibe si la barra está colapsada. */
  footer?: ReactNode | ((state: { collapsed: boolean }) => ReactNode);
  /**
   * Nombre accesible de la navegación.
   * @default 'Principal'
   */
  label?: string;
  /** Colapsada a solo íconos (controlado). */
  collapsed?: boolean;
  /**
   * Estado inicial si no es controlado.
   * @default false
   */
  defaultCollapsed?: boolean;
  /** Se llama al colapsar o expandir con el botón. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * Muestra el botón para colapsar. Dentro del menú de pantallas angostas nunca se muestra.
   * @default true
   */
  collapsible?: boolean;
  /**
   * Nombres del botón de colapsar.
   * @default { collapse: 'Colapsar menú', expand: 'Expandir menú' }
   */
  collapseLabels?: { collapse: string; expand: string };
  /**
   * Componente de enlace para los ítems con `href` (el `Link` de Next.js, por ejemplo).
   * Recibe `href`, `className`, `aria-current`, `title`, `onClick` y `children`.
   * @default 'a'
   */
  linkAs?: ElementType;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLElement>;
}

const DEFAULT_COLLAPSE_LABELS = { collapse: 'Colapsar menú', expand: 'Expandir menú' };

/**
 * Barra lateral de navegación principal: marca, grupos de destinos con ícono y pie.
 * Se colapsa a solo íconos. Dentro de `AppShell`, en pantallas angostas, se muestra en un menú.
 *
 * @example
 * <Sidebar
 *   brand={{ name: 'Estudio Norte', logo: <Avatar name="Estudio Norte" /> }}
 *   currentId="empresas"
 *   sections={[{ id: 'principal', items: [
 *     { id: 'inicio', label: 'Inicio', icon: Home, href: '/' },
 *     { id: 'empresas', label: 'Empresas', icon: Building2, href: '/empresas', count: 40 },
 *   ] }]}
 * />
 */
export function Sidebar({
  sections,
  currentId,
  onNavigate,
  brand,
  footer,
  label = 'Principal',
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  collapsible = true,
  collapseLabels = DEFAULT_COLLAPSE_LABELS,
  linkAs: Link = 'a',
  className,
  ref,
  ...rest
}: SidebarProps) {
  const { placement, onNavigate: closeMenu } = useContext(PlacementContext);
  const inDrawer = placement === 'drawer';
  const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsed);
  const collapsed = inDrawer ? false : (collapsedProp ?? ownCollapsed);
  const navId = useId();

  const toggle = () => {
    const next = !collapsed;
    if (collapsedProp === undefined) setOwnCollapsed(next);
    onCollapsedChange?.(next);
  };

  const footerNode = typeof footer === 'function' ? footer({ collapsed }) : footer;
  const CollapseIcon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <aside
      ref={ref}
      data-collapsed={collapsed || undefined}
      className={cx(
        'flex h-full min-h-0 flex-col gap-sidebar-gap overflow-hidden text-text',
        !inDrawer &&
          'rounded-sidebar-radius bg-sidebar-background p-sidebar-padding transition-all duration-(--ds-sidebar-transition-duration) ease-sidebar-transition-easing motion-reduce:transition-none',
        !inDrawer && (collapsed ? 'w-sidebar-width-collapsed' : 'w-sidebar-width'),
        className,
      )}
      {...rest}
    >
      {brand && !inDrawer && (
        <div
          className={cx(
            'flex h-sidebar-brand-height shrink-0 items-center gap-sidebar-item-gap px-sidebar-brand-padding-x',
            collapsed && 'justify-center',
          )}
        >
          {/* Caja del mismo ancho que el círculo de los ítems: logo, íconos y pie quedan en una columna. */}
          <span className="flex size-sidebar-item-icon-box-size shrink-0 items-center justify-center">{brand.logo}</span>
          <span className={cx('truncate text-sidebar-brand-typography text-sidebar-brand-text', collapsed && 'sr-only')}>{brand.name}</span>
        </div>
      )}
      <nav id={navId} aria-label={label} className="flex min-h-0 flex-1 flex-col gap-sidebar-gap overflow-y-auto">
        {sections.map((section) => (
          <div key={section.id} className="flex flex-col">
            {section.label && (
              <h2
                className={cx(
                  'truncate px-sidebar-section-label-padding-x pb-sidebar-section-label-padding-bottom text-sidebar-section-label-typography text-sidebar-section-label-text',
                  collapsed && 'sr-only',
                )}
              >
                {section.label}
              </h2>
            )}
            <ul className="flex flex-col gap-sidebar-section-gap">
              {section.items.map((item) => {
                const current = item.id === currentId;
                const Icon = item.icon;
                const props = {
                  'aria-current': current ? ('page' as const) : undefined,
                  title: collapsed ? item.label : undefined,
                  onClick: (event: MouseEvent<HTMLElement>) => {
                    onNavigate?.(item, event);
                    closeMenu?.();
                  },
                  className: cx(
                    'group flex h-sidebar-item-height w-full min-w-0 cursor-pointer items-center gap-sidebar-item-gap rounded-sidebar-item-radius text-left',
                    collapsed ? 'justify-center' : 'pe-sidebar-item-padding-end',
                    current
                      ? 'text-sidebar-item-active-typography text-sidebar-item-active-text'
                      : 'text-sidebar-item-typography text-sidebar-item-text hover:text-sidebar-item-text-hover',
                    focusRing,
                  ),
                };
                const content = (
                  <>
                    <span
                      data-part="icon"
                      className={cx(
                        'flex size-sidebar-item-icon-box-size shrink-0 items-center justify-center rounded-sidebar-item-icon-box-radius',
                        current
                          ? 'bg-sidebar-item-active-icon-box-background text-sidebar-item-active-icon'
                          : 'bg-sidebar-item-icon-box-background text-sidebar-item-icon-box-icon group-hover:bg-sidebar-item-icon-box-background-hover group-hover:text-sidebar-item-icon-box-icon-hover',
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-sidebar-item-icon-size shrink-0 stroke-(length:--ds-sidebar-item-icon-stroke-width)"
                      />
                    </span>
                    <span className={cx('min-w-0 flex-1 truncate', collapsed && 'sr-only')}>{item.label}</span>
                    {item.count !== undefined && ' '}
                    {item.count !== undefined && (
                      <span
                        className={cx(
                          'shrink-0 text-sidebar-item-count-typography text-sidebar-item-count-text tabular-nums',
                          collapsed && 'sr-only',
                        )}
                      >
                        {formatCount(item.count)}
                      </span>
                    )}
                  </>
                );
                return (
                  <li key={item.id}>
                    {item.href !== undefined ? (
                      <Link href={item.href} {...props}>
                        {content}
                      </Link>
                    ) : (
                      <button type="button" {...props}>
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {(footerNode !== undefined || (collapsible && !inDrawer)) && (
        <div className={cx('flex shrink-0 gap-sidebar-item-gap', collapsed ? 'flex-col items-center' : 'items-center justify-between')}>
          {footerNode !== undefined && <div className="min-w-0 flex-1">{footerNode}</div>}
          {collapsible && !inDrawer && (
            // Mismo círculo que los ítems (no IconButton): sigue redondo aunque el tema cambie radius.control.
            <button
              type="button"
              aria-label={collapsed ? collapseLabels.expand : collapseLabels.collapse}
              aria-controls={navId}
              onClick={toggle}
              className={cx(
                'flex size-sidebar-item-icon-box-size shrink-0 cursor-pointer items-center justify-center rounded-sidebar-item-icon-box-radius bg-sidebar-item-icon-box-background text-sidebar-item-icon-box-icon hover:bg-sidebar-item-icon-box-background-hover hover:text-sidebar-item-icon-box-icon-hover',
                focusRing,
              )}
            >
              <CollapseIcon
                aria-hidden="true"
                className="size-sidebar-item-icon-size stroke-(length:--ds-sidebar-item-icon-stroke-width)"
              />
            </button>
          )}
        </div>
      )}
    </aside>
  );
}
