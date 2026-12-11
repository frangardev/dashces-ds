import type { Meta, StoryObj } from '@storybook/react-vite';
import { defaultTheme, type ThemeName } from '@dashces/tokens';
import { expect } from 'storybook/test';
import { Colors, Radii, Spacing, Textures, Typography } from './Foundations';

const meta = {
  title: 'Fundamentos/Tokens',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;
const themeOf = (globals: Record<string, unknown>) => (globals.theme as ThemeName) ?? defaultTheme;

export const Colores: Story = {
  render: (_, { globals }) => <Colors theme={themeOf(globals)} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('color.accent')).toBeInTheDocument();
  },
};
export const Tipografia: Story = {
  name: 'Tipografía',
  render: (_, { globals }) => <Typography theme={themeOf(globals)} />,
  play: async ({ canvas }) => {
    for (const s of ['display', 'headline', 'title', 'body', 'label', 'caption', 'micro']) {
      await expect(canvas.getByText(`typography.${s}`)).toBeInTheDocument();
    }
  },
};
export const Espaciado: Story = { render: (_, { globals }) => <Spacing theme={themeOf(globals)} /> };
export const Radios: Story = { render: (_, { globals }) => <Radii theme={themeOf(globals)} /> };
export const Texturas: Story = {
  render: (_, { globals }) => <Textures theme={themeOf(globals)} />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img')).toHaveLength(7);
  },
};
