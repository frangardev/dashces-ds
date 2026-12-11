import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Building2, House, ListChecks } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar, sidebarMeta, type SidebarSection } from './index';
import { SidebarPlacementProvider } from './Sidebar';

const sections: SidebarSection[] = [
  { id: 'principal', items: [{ id: 'inicio', label: 'Inicio', icon: House }] },
  {
    id: 'ventas',
    label: 'Ventas',
    items: [
      { id: 'empresas', label: 'Empresas', icon: Building2, count: 1240 },
      { id: 'tareas', label: 'Tareas', icon: ListChecks, href: '/tareas' },
    ],
  },
];

describe('Sidebar', () => {
  it('renderiza con props mínimas: navegación con nombre y botón de colapsar', () => {
    render(<Sidebar sections={sections} />);
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('button', { name: 'Empresas 1,240' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Tareas' })).toHaveAttribute('href', '/tareas');
    expect(screen.getByRole('heading', { name: 'Ventas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Colapsar menú' })).toBeInTheDocument();
  });

  it('marca el destino actual y llama a onNavigate', async () => {
    const onNavigate = vi.fn();
    render(<Sidebar sections={sections} currentId="tareas" onNavigate={onNavigate} label="Navegación" />);
    expect(screen.getByRole('navigation', { name: 'Navegación' })).toBeInTheDocument();
    const current = screen.getByRole('link', { name: 'Tareas' });
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current.querySelector('[data-part="icon"]')!.className).toContain('bg-sidebar-item-active-icon-box-background');
    expect(screen.getByRole('button', { name: 'Inicio' }).querySelector('[data-part="icon"]')!.className).toContain(
      'bg-sidebar-item-icon-box-background',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Inicio' }));
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 'inicio' }), expect.anything());
  });

  it('colapsa sin control y avisa el cambio', async () => {
    const onCollapsedChange = vi.fn();
    const { container } = render(
      <Sidebar sections={sections} brand={{ name: 'Estudio Norte', logo: <span>EN</span> }} onCollapsedChange={onCollapsedChange} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Colapsar menú' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    const aside = container.querySelector('aside')!;
    expect(aside).toHaveAttribute('data-collapsed', 'true');
    expect(aside.className).toContain('w-sidebar-width-collapsed');
    expect(screen.getByText('Estudio Norte')).toHaveClass('sr-only');
    expect(screen.getByRole('button', { name: 'Inicio' })).toHaveAttribute('title', 'Inicio');
    await userEvent.click(screen.getByRole('button', { name: 'Expandir menú' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    expect(aside).not.toHaveAttribute('data-collapsed');
  });

  it('controlado: respeta collapsed aunque se pulse el botón', async () => {
    const onCollapsedChange = vi.fn();
    render(
      <Sidebar
        sections={sections}
        collapsed
        onCollapsedChange={onCollapsedChange}
        collapseLabels={{ collapse: 'Ocultar', expand: 'Mostrar' }}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Mostrar' }));
    expect(onCollapsedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole('button', { name: 'Mostrar' })).toBeInTheDocument();
  });

  it('el pie puede ser una función del estado', () => {
    render(<Sidebar sections={sections} defaultCollapsed footer={({ collapsed }) => <span>{collapsed ? 'ML' : 'Mariana López'}</span>} />);
    expect(screen.getByText('ML')).toBeInTheDocument();
  });

  it('sin botón de colapsar ni pie no muestra la zona inferior', () => {
    const { container } = render(<Sidebar sections={sections} collapsible={false} footer="Ayuda" />);
    expect(screen.queryByRole('button', { name: 'Colapsar menú' })).toBeNull();
    expect(screen.getByText('Ayuda')).toBeInTheDocument();
    const { container: bare } = render(<Sidebar sections={sections} collapsible={false} />);
    expect(bare.querySelector('aside')!.children).toHaveLength(1);
    expect(container.querySelector('aside')!.children).toHaveLength(2);
  });

  it('acepta un componente de enlace propio', () => {
    const Link = ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
      <a data-router="" {...props}>
        {children}
      </a>
    );
    render(<Sidebar sections={sections} linkAs={Link} />);
    expect(screen.getByRole('link', { name: 'Tareas' })).toHaveAttribute('data-router');
  });

  it('dentro del menú de AppShell: sin panel propio, nunca colapsada y cierra al navegar', async () => {
    const close = vi.fn();
    const { container } = render(
      <SidebarPlacementProvider value={{ placement: 'drawer', onNavigate: close }}>
        <Sidebar sections={sections} collapsed brand={{ name: 'Estudio Norte', logo: <span>EN</span> }} />
      </SidebarPlacementProvider>,
    );
    const aside = container.querySelector('aside')!;
    expect(aside).not.toHaveAttribute('data-collapsed');
    expect(aside.className).not.toContain('bg-sidebar-background');
    expect(screen.queryByText('Estudio Norte')).toBeNull();
    expect(screen.queryByRole('button', { name: /menú/ })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Inicio' }));
    expect(close).toHaveBeenCalledOnce();
  });

  it('secciones vacías y nombres largos', () => {
    render(
      <Sidebar
        sections={[
          { id: 'vacia', label: 'Vacía', items: [] },
          { id: 'larga', items: [{ id: 'x', label: 'Seguimiento de oportunidades del sector salud', icon: House }] },
        ]}
      />,
    );
    expect(screen.getByText('Seguimiento de oportunidades del sector salud').className).toContain('truncate');
  });

  it('la metadata describe Sidebar', () => {
    expect(sidebarMeta.colorRules.accent).toMatch(/Nunca/);
  });
});
