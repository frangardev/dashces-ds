import type { Meta, StoryObj } from '@storybook/react-vite';
import { themes } from '@dashces/tokens';
import { expect } from 'storybook/test';
import { FunnelCard, LeadsCard, NextStepsCard } from '../patrones/bloques';

const meta = {
  title: 'Temas/Comparación',
  id: 'temas-comparacion',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Las mismas piezas en cada tema, lado a lado. `data-theme` funciona en cualquier contenedor:
 * ningún componente sabe en qué tema está.
 */
export const LadoALado: Story = {
  name: 'Lado a lado',
  // Las mismas tarjetas se repiten a propósito (una vez por tema): sus regiones comparten nombre.
  parameters: { a11y: { config: { rules: [{ id: 'landmark-unique', enabled: false }] } } },
  decorators: [(Story) => <div className="-m-6">{Story()}</div>],
  render: () => (
    <div className="grid xl:grid-cols-2">
      {themes.map((theme) => (
        <section
          key={theme}
          data-theme={theme}
          aria-label={`Tema ${theme}`}
          className="flex flex-col gap-4 bg-canvas p-6 font-base text-text"
        >
          <h2 className="text-title">{theme}</h2>
          <FunnelCard period="tri" />
          <div className="grid gap-4 md:grid-cols-2">
            <LeadsCard period="tri" />
            <NextStepsCard />
          </div>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const theme of themes) await expect(canvas.getByRole('region', { name: `Tema ${theme}` })).toHaveAttribute('data-theme', theme);
  },
};
