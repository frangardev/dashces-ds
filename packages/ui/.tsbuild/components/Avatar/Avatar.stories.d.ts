import type { StoryObj } from '@storybook/react-vite';
import { Avatar } from './Avatar';
declare const meta: {
  title: string;
  component: typeof Avatar;
  args: {
    name: string;
  };
};
export default meta;
type Story = StoryObj<typeof meta>;
export declare const Default: Story;
export declare const Company: Story;
export declare const Sizes: Story;
export declare const WithName: Story;
