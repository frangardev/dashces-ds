import type { StoryObj } from '@storybook/react-vite';
import { StatusLabel } from './StatusLabel';
declare const meta: {
  title: string;
  component: typeof StatusLabel;
  args: {
    status: 'in-progress';
  };
  argTypes: {
    status: {
      control: 'select';
      options: string[];
    };
  };
};
export default meta;
type Story = StoryObj<typeof meta>;
export declare const AllStatuses: Story;
export declare const Client: Story;
export declare const CustomLabel: Story;
