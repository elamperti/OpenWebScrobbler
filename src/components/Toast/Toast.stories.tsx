import { fn } from 'storybook/test';

import Toast from './Toast';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Alert } from 'components/AlertZone/types';

const onDismiss = fn();
const onRetry = fn();

// Flat, control-friendly args; the render fn assembles them into an Alert so the
// type/title/message can be tweaked from Storybook controls without editing JSON.
type StoryArgs = {
  type: Alert['type'];
  title: string;
  message: string;
  errorNumber?: number;
  dismissible: boolean;
};

const meta: Meta<StoryArgs> = {
  title: 'Components/Toast',
  component: Toast,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    // Use the story's literal source; the dynamic jsx serializer hangs on the
    // React element passed inside alert.rawMessage (WithAction).
    docs: { source: { type: 'code' } },
  },
  decorators: [
    (Story) => (
      <div className="flex justify-end">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    type: {
      control: 'select',
      options: ['info', 'success', 'warning', 'danger'] satisfies Alert['type'][],
    },
    title: { control: 'text' },
    message: { control: 'text', description: 'Leave empty for a title-only toast' },
    errorNumber: { control: 'number' },
    dismissible: { control: 'boolean' },
  },
  args: {
    type: 'info',
    title: 'Heads up',
    message: 'Something you might want to know about.',
    errorNumber: undefined,
    dismissible: true,
  },
  render: ({ type, title, message, errorNumber, dismissible }) => (
    <Toast
      alert={{
        id: '1',
        type,
        title,
        rawMessage: message || undefined,
        errorNumber: errorNumber == null || Number.isNaN(Number(errorNumber)) ? undefined : Number(errorNumber),
      }}
      onDismiss={dismissible ? onDismiss : undefined}
    />
  ),
};

export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {};

export const Success: Story = {
  args: { type: 'success', title: 'Saved', message: 'Your changes were saved.' },
};

export const Warning: Story = {
  args: { type: 'warning', title: 'Careful', message: 'This action may take a while.' },
};

export const Danger: Story = {
  args: { type: 'danger', title: 'Something went wrong', message: 'We could not reach the server.', errorNumber: 503 },
};

export const TitleOnly: Story = {
  args: { title: 'Notification sent', message: '' },
};

// Action lives inside rawMessage (a ReactNode), so no component change is needed.
export const WithAction: Story = {
  args: { type: 'danger', title: 'Upload failed', errorNumber: 503, dismissible: true },
  render: ({ type, title, dismissible }) => (
    <Toast
      alert={{
        id: '1',
        type,
        title,
        rawMessage: (
          <div className="flex flex-col items-start gap-1.5">
            <span>We couldn&apos;t upload your file.</span>
            <button type="button" onClick={onRetry} className="text-xs font-medium text-(--danger-hi) hover:underline">
              Try again
            </button>
          </div>
        ),
      }}
      onDismiss={dismissible ? onDismiss : undefined}
    />
  ),
};
