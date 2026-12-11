import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { StatusLabel, statusLabels, type CompanyStatus } from './StatusLabel';

const meta = {
  title: 'Base/StatusLabel',
  component: StatusLabel,
  args: { status: 'in-progress' },
  argTypes: { status: { control: 'select', options: Object.keys(statusLabels) } },
} satisfies Meta<typeof StatusLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllStatuses: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {(Object.keys(statusLabels) as CompanyStatus[]).map((s) => (
        <StatusLabel key={s} status={s} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const text of Object.values(statusLabels)) await expect(canvas.getByText(text)).toBeInTheDocument();
  },
};

export const Client: Story = { args: { status: 'client' } };
export const CustomLabel: Story = { args: { status: 'client', label: 'Clientes' } };
