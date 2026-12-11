import type { StoryObj } from '@storybook/react-vite';
import { Checkbox } from './Checkbox';
declare const meta: {
  title: string;
  component: typeof Checkbox;
  args: {
    label: string;
    onCheckedChange: import('storybook/test').Mock<import('storybook/test').Procedure>;
  };
};
export default meta;
type Story = StoryObj<typeof meta>;
export declare const Default: Story;
export declare const Checked: Story;
export declare const Indeterminate: Story;
export declare const HiddenLabel: Story;
export declare const Disabled: Story;
