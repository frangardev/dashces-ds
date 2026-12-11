import type { StoryObj } from '@storybook/react-vite';
import { SegmentedControl } from './SegmentedControl';
declare const meta: {
  title: string;
  component: typeof SegmentedControl;
  args: {
    'aria-label': string;
    options: {
      value: string;
      label: string;
    }[];
    defaultValue: string;
    onValueChange: import('storybook/test').Mock<import('storybook/test').Procedure>;
  };
};
export default meta;
type Story = StoryObj<typeof meta>;
export declare const Default: Story;
export declare const Keyboard: Story;
export declare const WithDisabled: Story;
