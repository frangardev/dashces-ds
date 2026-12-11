import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { page } from 'vitest/browser';
import { House, Building2 } from 'lucide-react';
import { afterEach, describe, expect, it } from 'vitest';
import { Sidebar } from '../Sidebar/Sidebar';
import { AppShell, appShellMeta } from './index';

const sidebar = (
  <Sidebar
    sections={[
      {
        id: 'principal',
        items: [
          { id: 'inicio', label: 'Inicio', icon: House },
          { id: 'empresas', label: 'Empresas', icon: Building2 },
        ],
      },
    ]}
  />
);

describe('AppShell', () => {
  afterEach(async () => {
    await page.viewport(414, 896);
  });

  it('renderiza con props mínimas: contenido principal, barra y salto', () => {
    const { container } = render(
      <AppShell sidebar={sidebar}>
        <h1>Métricas</h1>
      </AppShell>,
    );
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Métricas' }));
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toBeInTheDocument();
    expect(container.querySelector('[data-part="sidebar"] nav')).not.toBeNull();
  });

  it('el salto lleva el foco al contenido sin cambiar la URL', async () => {
    const before = window.location.href;
    render(
      <AppShell sidebar={sidebar} skipLinkLabel="Ir al contenido">
        <p>Contenido</p>
      </AppShell>,
    );
    await userEvent.click(screen.getByRole('link', { name: 'Ir al contenido' }));
    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.href).toBe(before);
  });

  it('en pantalla angosta abre el menú, navega y lo cierra', async () => {
    await page.viewport(414, 896);
    render(
      <AppShell sidebar={sidebar} brand="Estudio Norte" menuLabel="Navegación" menuTitle="Secciones" className="extra">
        <p>Contenido</p>
      </AppShell>,
    );
    expect(screen.getByText('Estudio Norte')).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Navegación' }));
    const dialog = screen.getByRole('dialog', { name: 'Secciones' });
    expect(dialog).toHaveAttribute('data-side', 'start');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Empresas' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('en pantalla ancha la barra es visible y la barra superior no', async () => {
    await page.viewport(1280, 800);
    const { container } = render(
      <AppShell sidebar={sidebar} brand="Estudio Norte">
        <p>Contenido</p>
      </AppShell>,
    );
    // Sin el CSS de Tailwind las clases md: no actúan: se comprueba que estén puestas.
    expect(container.querySelector('[data-part="sidebar"]')!.className).toContain('md:block');
    expect(container.querySelector('[data-part="topbar"]')!.className).toContain('md:hidden');
  });

  it('la metadata describe AppShell', () => {
    expect(appShellMeta.category).toBe('estructura');
  });
});
