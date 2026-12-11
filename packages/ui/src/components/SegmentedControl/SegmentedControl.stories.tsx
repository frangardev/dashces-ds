import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { SegmentedControl } from './SegmentedControl';

const periods = [
  { value: 'mes', label: 'Este mes' },
  { value: 'tri', label: '3 meses' },
  { value: 'ano', label: 'Este año' },
];

const meta = {
  title: 'Base/SegmentedControl',
  component: SegmentedControl,
  args: { 'aria-label': 'Periodo', options: periods, defaultValue: 'tri', onValueChange: fn() },
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Este año' }));
    await expect(canvas.getByRole('radio', { name: 'Este año' })).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalledWith('ano');
  },
};

export const Keyboard: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.tab();
    const tri = canvas.getByRole('radio', { name: '3 meses' });
    await expect(tri).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'Este año' })).toHaveFocus();
    await expect(args.onValueChange).toHaveBeenLastCalledWith('ano');
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'Este mes' })).toBeChecked();
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('radio', { name: 'Este año' })).toBeChecked();
    await userEvent.keyboard('{Home}');
    await expect(canvas.getByRole('radio', { name: 'Este mes' })).toBeChecked();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('radio', { name: 'Este año' })).toHaveFocus();
  },
};

export const WithDisabled: Story = {
  args: {
    options: [
      { value: 'tabla', label: 'Tabla' },
      { value: 'tablero', label: 'Tablero', disabled: true },
      { value: 'mapa', label: 'Mapa' },
    ],
    defaultValue: 'tabla',
    'aria-label': 'Vista',
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('radio', { name: 'Tabla' }));
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: 'Mapa' })).toBeChecked();
  },
};
