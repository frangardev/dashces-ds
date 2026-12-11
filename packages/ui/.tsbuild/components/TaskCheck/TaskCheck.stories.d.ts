import type { StoryObj } from '@storybook/react-vite';
import { TaskCheck } from './TaskCheck';
declare const meta: {
  title: string;
  component: typeof TaskCheck;
  args: {
    task: string;
    onDoneChange: import('storybook/test').Mock<import('storybook/test').Procedure>;
  };
  argTypes: {
    status: {
      control: 'inline-radio';
      options: string[];
    };
  };
};
export default meta;
type Story = StoryObj<typeof meta>;
export declare const Pending: Story;
export declare const Overdue: Story;
export declare const Done: Story;
export declare const Toggle: Story;
export declare const Disabled: Story;
