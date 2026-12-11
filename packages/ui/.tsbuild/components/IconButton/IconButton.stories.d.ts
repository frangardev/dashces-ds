import type { StoryObj } from '@storybook/react-vite';
import { IconButton } from './IconButton';
declare const meta: {
  title: string;
  component: typeof IconButton;
  args: {
    icon: import('lucide-react').LucideIcon;
    label: string;
    onClick: import('storybook/test').Mock<import('storybook/test').Procedure>;
  };
  argTypes: {
    icon: {
      options: string[];
      mapping: {
        Plus: import('lucide-react').LucideIcon;
        Phone: import('lucide-react').LucideIcon;
        FileText: import('lucide-react').LucideIcon;
        MessageCircle: import('lucide-react').LucideIcon;
        Search: import('lucide-react').LucideIcon;
        X: import('lucide-react').LucideIcon;
      };
      control: {
        type: 'select';
      };
    };
    variant: {
      control: 'inline-radio';
      options: string[];
    };
    size: {
      control: 'inline-radio';
      options: string[];
    };
  };
};
export default meta;
type Story = StoryObj<typeof meta>;
export declare const Primary: Story;
export declare const Secondary: Story;
export declare const Ghost: Story;
export declare const Sizes: Story;
export declare const Disabled: Story;
export declare const Loading: Story;
export declare const Keyboard: Story;
