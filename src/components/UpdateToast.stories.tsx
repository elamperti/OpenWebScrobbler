import { fn } from 'storybook/test';

import UpdateToast from './UpdateToast';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/UpdateToast',
  component: UpdateToast,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    onUpdate: fn(),
  },
} satisfies Meta<typeof UpdateToast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
