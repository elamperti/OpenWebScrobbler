import Button from './Button';

import type { Meta, StoryObj } from '@storybook/react-vite';

const colors = ['neutral', 'primary', 'secondary', 'accent', 'ghost', 'info', 'success', 'warning', 'error'] as const;
const sizes = ['xs', 'sm', 'md', 'lg'] as const;

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    color: { control: 'select', options: colors },
    size: { control: 'inline-radio', options: sizes },
    variant: { control: 'inline-radio', options: ['outline', 'link'] },
    active: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    children: 'Scrobble',
    color: 'primary',
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Colors: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button>Default</Button>
      {colors.map((color) => (
        <Button key={color} color={color}>
          {color}
        </Button>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button color="primary" active>
        Active
      </Button>
      <Button color="primary" disabled>
        Disabled
      </Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      {sizes.map((size) => (
        <Button key={size} color="primary" size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button color="primary">Solid</Button>
      <Button color="primary" variant="outline">
        Outline
      </Button>
      <Button color="primary" variant="link">
        Link
      </Button>
    </div>
  ),
};

export const FullWidth: Story = {
  args: { fullWidth: true },
};
