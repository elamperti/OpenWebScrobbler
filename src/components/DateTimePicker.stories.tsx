import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import DateTimePicker from './DateTimePicker';

import type { Meta, StoryObj } from '@storybook/react-vite';

function DateTimePickerDemo() {
  const [value, setValue] = useState(() => new Date());
  return <DateTimePicker value={value} onChange={setValue} />;
}

const queryClient = new QueryClient();

const meta = {
  title: 'Components/DateTimePicker',
  component: DateTimePicker,
  tags: ['autodocs'],
  args: {
    value: new Date(),
    onChange: () => {},
  },
  decorators: [
    (Story) => (
      // useSettings() reads from TanStack Query, which the global preview does not provide.
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  render: () => <DateTimePickerDemo />,
} satisfies Meta<typeof DateTimePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
