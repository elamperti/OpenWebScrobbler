import { Button } from 'react-daisyui';

import Tooltip from './Tooltip';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    msg: 'Fly me to the moon',
    placement: 'top',
    children: <Button size="sm">Hover me</Button>,
  },
  argTypes: {
    placement: { control: { type: 'inline-radio' }, options: ['top', 'bottom', 'left', 'right'] },
    children: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: '3rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
