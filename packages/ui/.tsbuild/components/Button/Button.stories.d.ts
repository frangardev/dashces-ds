import type { StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
declare const meta: {
  title: string;
  component: typeof Button;
  args: {
    children: string;
    onClick: import('storybook/test').Mock<import('storybook/test').Procedure>;
  };
  argTypes: {
    icon: {
      options: string[];
      mapping: {
        ninguno: undefined;
        Plus: import('lucide-react').LucideIcon;
        Send: import('lucide-react').LucideIcon;
        FileText: import('lucide-react').LucideIcon;
        ArrowRight: import('lucide-react').LucideIcon;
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
    iconPosition: {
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
export declare const Small: Story;
export declare const WithIcon: Story;
export declare const Disabled: Story;
export declare const Loading: Story;
export declare const Keyboard: Story;
export declare const FormFooter: Story;
export declare const LongText: Story;
