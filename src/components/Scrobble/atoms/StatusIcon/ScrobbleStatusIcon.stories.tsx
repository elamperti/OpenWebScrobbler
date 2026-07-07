import { ScrobbleStatusIcon } from './ScrobbleStatusIcon';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Scrobble/Atoms/StatusIcon',
  component: ScrobbleStatusIcon,
  parameters: { layout: 'centered' },
  args: { status: 'success' },
  argTypes: {
    status: {
      control: 'inline-radio',
      options: ['success', 'retry', 'error', 'pending', 'queued'],
    },
  },
} satisfies Meta<typeof ScrobbleStatusIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};
export const Retry: Story = { args: { status: 'retry' } };
export const Error: Story = { args: { status: 'error' } };
export const Pending: Story = { args: { status: 'pending' } };
export const Queued: Story = { args: { status: 'queued' } };

export const AllStatuses: Story = {
  render: () => (
    <div className="flex gap-4">
      {(['success', 'retry', 'error', 'pending', 'queued'] as const).map((status) => (
        <div key={status} className="flex flex-col items-center gap-1 text-xs">
          <ScrobbleStatusIcon status={status} />
          <span>{status}</span>
        </div>
      ))}
    </div>
  ),
};
