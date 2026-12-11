import { useId } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { TextureDefs, TextureSwatch, textureCount, textureFill, textureFor } from './TextureDefs';

const meta = {
  title: 'Gráficas/TextureDefs',
  id: 'graficas-texturedefs',
  component: TextureSwatch,
  subcomponents: { TextureDefs },
  args: { texture: 1 },
} satisfies Meta<typeof TextureSwatch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Todas: Story = {
  render: () => (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
      {Array.from({ length: textureCount }, (_, i) => i + 1).map((n) => (
        <li key={n} className="flex flex-col gap-2 rounded-card bg-surface p-card-padding">
          <TextureSwatch texture={n} size="fill" label={`Textura ${n}`} className="h-32 rounded-panel" />
          <span className="px-2 pb-2 text-label text-text-muted">chart.texture.{n}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getAllByRole('img')).toHaveLength(textureCount);
    const kinds = [...canvasElement.querySelectorAll('pattern')].map((p) => p.getAttribute('data-kind'));
    await expect(new Set(kinds)).toEqual(new Set(['lines', 'crosshatch', 'dots']));
  },
};

const SOURCES = ['Contacto directo', 'Contenido en LinkedIn', 'Referido', 'Alianza'];

export const MuestrasEnLista: Story = {
  render: () => (
    <ul className="flex max-w-widget flex-col gap-2 rounded-card bg-surface p-5 text-caption">
      {SOURCES.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <TextureSwatch texture={textureFor(i)} />
          {s}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const swatches = canvasElement.querySelectorAll('svg[aria-hidden="true"]');
    await expect(swatches).toHaveLength(SOURCES.length);
  },
};

function CustomBars() {
  const id = useId();
  const values = [64, 48, 30, 16];
  return (
    <svg
      role="img"
      aria-label="Barras de ejemplo con texturas"
      viewBox="0 0 240 80"
      className="w-full max-w-widget rounded-panel bg-surface"
    >
      <TextureDefs idPrefix={id} textures={values.map((_, i) => textureFor(i))} />
      {values.map((v, i) => (
        <rect key={i} x={12 + i * 56} y={76 - v} width={44} height={v} fill={textureFill(id, textureFor(i))} />
      ))}
    </svg>
  );
}

export const DefsEnSvg: Story = {
  render: () => <CustomBars />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: 'Barras de ejemplo con texturas' })).toBeInTheDocument();
    await expect(canvasElement.querySelectorAll('pattern')).toHaveLength(4);
  },
};
