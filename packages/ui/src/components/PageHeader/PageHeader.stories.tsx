import type { Meta, StoryObj } from '@storybook/react-vite';
import { Plus } from 'lucide-react';
import { expect, fn } from 'storybook/test';
import { Button } from '../Button/Button';
import { SegmentedControl } from '../SegmentedControl/SegmentedControl';
import { PageHeader } from './PageHeader';

const onPeriod = fn();

const meta = {
  title: 'Estructura/PageHeader',
  id: 'estructura-pageheader',
  component: PageHeader,
  args: { title: 'Métricas', description: 'Datos de los últimos 3 meses.' },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { level: 1, name: 'Métricas' })).toBeInTheDocument();
    await expect(canvas.getByText('Datos de los últimos 3 meses.')).toBeInTheDocument();
  },
};

export const WithPeriod: Story = {
  args: {
    actions: (
      <SegmentedControl
        aria-label="Periodo"
        defaultValue="tri"
        onValueChange={onPeriod}
        options={[
          { value: 'mes', label: 'Este mes' },
          { value: 'tri', label: '3 meses' },
          { value: 'ano', label: 'Este año' },
        ]}
      />
    ),
  },
  play: async ({ canvas, userEvent }) => {
    onPeriod.mockClear();
    await userEvent.click(canvas.getByRole('radio', { name: 'Este año' }));
    await expect(onPeriod).toHaveBeenCalledWith('ano');
  },
};

export const WithPrimaryAction: Story = {
  args: {
    title: 'Empresas',
    description: '40 empresas · 15 en proceso',
    actions: <Button icon={Plus}>Agregar empresa</Button>,
  },
};

export const TitleOnly: Story = { args: { description: undefined, title: 'Ajustes' } };

export const LongTitle: Story = {
  args: {
    title: 'Seguimiento de oportunidades de consultoría para el sector salud',
    description: 'Clínicas, hospitales y laboratorios del norte del país.',
    actions: <Button variant="secondary">Exportar</Button>,
  },
};
