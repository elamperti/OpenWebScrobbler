import { ProgressItem } from './ProgressItem';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/ProgressItem',
  component: ProgressItem,
  tags: ['autodocs'],
  args: {
    children: 'Scrobbling album',
  },
  argTypes: {
    children: { table: { disable: true } },
  },
} satisfies Meta<typeof ProgressItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Waiting: Story = {};

export const Loading: Story = {
  args: { isLoading: true },
};

export const Done: Story = {
  args: { isDone: true },
};

export const Error: Story = {
  args: { isError: true },
};
