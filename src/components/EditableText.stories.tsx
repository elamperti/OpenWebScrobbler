import { fn } from 'storybook/test';

import EditableText from './EditableText';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/EditableText',
  component: EditableText,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    value: 'My playlist',
    onEdit: fn(),
  },
} satisfies Meta<typeof EditableText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};
