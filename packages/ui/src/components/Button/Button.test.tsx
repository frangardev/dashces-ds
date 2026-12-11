import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Plus, ArrowRight } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { Button, buttonMeta } from './index';

describe('Button', () => {
  it('renderiza con props mínimas como botón primary md de tipo button', () => {
    render(<Button>Guardar</Button>);
    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button.className).toContain('bg-button-primary-background');
    expect(button.className).toContain('h-button-height-md');
    expect(button).not.toHaveAttribute('aria-busy');
  });

  it('acepta todas las props', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button
        ref={ref}
        variant="ghost"
        size="sm"
        icon={ArrowRight}
        iconPosition="end"
        fullWidth
        type="submit"
        className="extra"
        data-id="x"
      >
        Ver todas
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Ver todas' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toHaveAttribute('data-id', 'x');
    expect(button.className).toContain('bg-button-ghost-background');
    expect(button.className).toContain('h-button-height-sm');
    expect(button.className).toContain('w-full');
    expect(button.className).toContain('extra');
    // El ícono va después del texto.
    expect(button.lastElementChild?.tagName.toLowerCase()).toBe('svg');
  });

  it.each(['primary', 'secondary', 'ghost'] as const)('aplica la variante %s', (variant) => {
    render(<Button variant={variant}>Acción</Button>);
    expect(screen.getByRole('button').className).toContain(`bg-button-${variant}-background`);
  });

  it('el ícono es decorativo y va al inicio por defecto', () => {
    render(<Button icon={Plus}>Agregar tarea</Button>);
    const button = screen.getByRole('button', { name: 'Agregar tarea' });
    const svg = button.firstElementChild;
    expect(svg?.tagName.toLowerCase()).toBe('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
  });

  it('llama a onClick con el evento', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Enviar</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0]?.[0]).toHaveProperty('type', 'click');
  });

  it('no llama a onClick en disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Enviar
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'), { pointerEventsCheck: 0 });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('en loading muestra el indicador, marca aria-busy, ignora clics y no envía formularios', async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault());
    render(
      <form onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
        <Button loading icon={Plus} type="submit" onClick={onClick}>
          Enviando…
        </Button>
      </form>,
    );
    const button = screen.getByRole('button', { name: 'Enviando…' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument();
    expect(button.querySelectorAll('svg')).toHaveLength(1);
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('en loading con ícono al final no muestra el ícono final', () => {
    render(
      <Button loading icon={ArrowRight} iconPosition="end">
        Ver todas
      </Button>,
    );
    expect(screen.getByRole('button').querySelectorAll('svg')).toHaveLength(1);
  });

  it('soporta textos largos sin romperse en varias líneas', () => {
    render(<Button>Enviar cotización actualizada a Clínica Vértice y Nova Logística</Button>);
    expect(screen.getByRole('button').className).toContain('whitespace-nowrap');
  });

  it('la metadata está completa y es coherente', () => {
    expect(buttonMeta.name).toBe('Button');
    expect(buttonMeta.colorRules.accent).toMatch(/^Nunca/);
    for (const key of [
      'whenToUse',
      'whenNotToUse',
      'anatomy',
      'variants',
      'states',
      'content',
      'tokens',
      'composition',
      'doAndDont',
      'examples',
    ] as const) {
      expect(buttonMeta[key].length, key).toBeGreaterThan(0);
    }
    for (const e of buttonMeta.examples) expect(e.storyId).toMatch(/^base-button--[a-z-]+$/);
  });
});
