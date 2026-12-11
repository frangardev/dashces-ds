import type { StoryObj } from '@storybook/react-vite';
import { SignalBadge } from './SignalBadge';
declare const meta: {
  title: string;
  component: typeof SignalBadge;
  args: {
    children: string;
  };
};
export default meta;
type Story = StoryObj<typeof meta>;
export declare const Default: Story;
export declare const InRow: Story;
