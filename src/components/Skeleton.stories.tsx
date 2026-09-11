import Skeleton from './Skeleton';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    as: 'div',
    className: 'h-8 w-48',
  },
  argTypes: {
    as: { control: { type: 'inline-radio' }, options: ['div', 'span'] },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Circle: Story = {
  args: { className: 'size-16 rounded-full' },
};

export const InlineText: Story = {
  args: { as: 'span', className: 'w-40' },
  render: (args) => (
    <h3 className="text-xl font-medium">
      <Skeleton {...args} />
    </h3>
  ),
};

export const CardPlaceholder: Story = {
  render: () => (
    <div className="flex items-center gap-4 w-72">
      <Skeleton className="size-16 shrink-0 rounded-full" />
      <div className="flex flex-col gap-2 w-full">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  ),
};
