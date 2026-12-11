import { useId, useMemo, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { Menu } from 'lucide-react';
import { cx } from '../../utils/cx';
import { focusRing } from '../../utils/styles';
import { Drawer } from '../Drawer/Drawer';
import { IconButton } from '../IconButton/IconButton';
import { SidebarPlacementProvider } from '../Sidebar/Sidebar';

export interface AppShellProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Navegación: un `Sidebar`. Fija a la izquierda desde md; en pantallas angostas, dentro de un menú. Obligatorio. */
  sidebar: ReactNode;
  /** Contenido de la página: `PageHeader` y las filas de tarjetas. Obligatorio. */
  children: ReactNode;
  /** Marca en la barra superior de pantallas angostas (logo y nombre). */
  brand?: ReactNode;
  /**
   * Nombre accesible del botón que abre el menú en pantallas angostas.
   * @default 'Abrir menú'
   */
  menuLabel?: string;
  /**
   * Título del menú en pantallas angostas.
   * @default 'Menú'
   */
  menuTitle?: string;
  /**
   * Texto del enlace para saltar la navegación con teclado.
   * @default 'Saltar al contenido'
   */
  skipLinkLabel?: string;
  /** Referencia al elemento raíz. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Estructura de una vista: barra lateral de navegación, contenido centrado con ancho máximo
 * y, en pantallas angostas, barra superior con un botón que abre la navegación en un menú.
 * Incluye un enlace para saltar al contenido con teclado.
 *
 * @example
 * <AppShell sidebar={<Sidebar sections={…} currentId="metricas" />} brand="Estudio Norte">
 *   <PageHeader title="Métricas" description="Últimos 3 meses" />
 *   …
 * </AppShell>
 */
export function AppShell({
  sidebar,
  children,
  brand,
  menuLabel = 'Abrir menú',
  menuTitle = 'Menú',
  skipLinkLabel = 'Saltar al contenido',
  className,
  ref,
  ...rest
}: AppShellProps) {
  const mainId = useId();
  const mainRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerContext = useMemo(() => ({ placement: 'drawer' as const, onNavigate: () => setMenuOpen(false) }), []);

  return (
    <div ref={ref} className={cx('min-h-dvh bg-app-shell-background text-text md:flex', className)} {...rest}>
      <a
        href={`#${mainId}`}
        // Mueve el foco sin cambiar la URL (no interfiere con el router de la app).
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
        className={cx(
          'sr-only focus:not-sr-only focus:fixed focus:top-app-shell-skip-link-offset focus:left-app-shell-skip-link-offset focus:z-10',
          'focus:inline-flex focus:h-app-shell-skip-link-height focus:items-center focus:rounded-app-shell-skip-link-radius focus:bg-app-shell-skip-link-background focus:px-app-shell-skip-link-padding-x focus:text-app-shell-skip-link-typography focus:text-app-shell-skip-link-text',
          focusRing,
        )}
      >
        {skipLinkLabel}
      </a>
      <div data-part="sidebar" className="sticky top-0 hidden h-dvh shrink-0 p-app-shell-sidebar-inset md:block">
        {sidebar}
      </div>
      <header
        data-part="topbar"
        className="flex items-center gap-app-shell-topbar-gap px-app-shell-topbar-padding-x py-app-shell-topbar-padding-y md:hidden"
      >
        <IconButton icon={Menu} label={menuLabel} variant="ghost" onClick={() => setMenuOpen(true)} />
        {brand !== undefined && (
          <div className="flex min-h-app-shell-topbar-height min-w-0 items-center text-app-shell-topbar-typography">{brand}</div>
        )}
      </header>
      <Drawer open={menuOpen} onOpenChange={setMenuOpen} title={menuTitle} side="start">
        {menuOpen && <SidebarPlacementProvider value={drawerContext}>{sidebar}</SidebarPlacementProvider>}
      </Drawer>
      <main
        ref={mainRef}
        id={mainId}
        tabIndex={-1}
        className="min-w-0 flex-1 px-app-shell-padding-x pt-app-shell-padding-top pb-app-shell-padding-bottom outline-none md:px-app-shell-padding-x-wide"
      >
        <div className="mx-auto flex w-full max-w-app-shell-content-max-width flex-col gap-app-shell-gap">{children}</div>
      </main>
    </div>
  );
}
