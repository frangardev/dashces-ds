import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { TaskCheck, type TaskStatus } from './TaskCheck';

const meta = {
  title: 'Base/TaskCheck',
  component: TaskCheck,
  args: { task: 'Llamada de diagnóstico', onDoneChange: fn() },
  argTypes: { status: { control: 'inline-radio', options: ['pending', 'overdue', 'done'] } },
} satisfies Meta<typeof TaskCheck>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = { args: { status: 'pending' } };

export const Overdue: Story = {
  args: { status: 'overdue', task: 'Enviar propuesta a Nova Logística' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox', { name: 'Completar: Enviar propuesta a Nova Logística (vencida)' })).not.toBeChecked();
  },
};

export const Done: Story = {
  args: { status: 'done', task: 'Enviar cotización a Aula Norte' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeChecked();
  },
};

export const Toggle: Story = {
  render: function Render(args) {
    const [status, setStatus] = useState<TaskStatus>('overdue');
    return (
      <TaskCheck
        {...args}
        status={status}
        onDoneChange={(done) => {
          args.onDoneChange?.(done);
          setStatus(done ? 'done' : 'pending');
        }}
      />
    );
  },
  play: async ({ canvas, userEvent, args }) => {
    const check = canvas.getByRole('checkbox');
    await userEvent.click(check);
    await expect(args.onDoneChange).toHaveBeenLastCalledWith(true);
    await expect(check).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(args.onDoneChange).toHaveBeenLastCalledWith(false);
    await expect(check).not.toBeChecked();
    await expect(check).toHaveAccessibleName('Completar: Llamada de diagnóstico');
  },
};

export const Disabled: Story = { args: { disabled: true } };
