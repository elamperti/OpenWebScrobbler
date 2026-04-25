import { Provider } from 'react-redux';
import { faCircleInfo } from '@fortawesome/free-solid-svg-icons';
import { fn } from 'storybook/test';

import AlertItem from './AlertItem';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Alert } from '../types';
import type { Store } from 'redux';

// AlertItem dispatches dismissAlert on close; a no-op store keeps the story
// self-contained without pulling in the app's real Redux store.
const noopStore = {
  getState: () => ({ alerts: [] }),
  subscribe: () => () => {},
  dispatch: fn(),
} as unknown as Store;

// Flat, control-friendly args; the render fn assembles them into the Alert props
// so type/title/message can be tweaked from Storybook controls.
type StoryArgs = {
  type: Alert['type'];
  title: string;
  message: string;
  errorNumber?: number;
  showIcon: boolean;
};

const meta: Meta<StoryArgs> = {
  title: 'Components/AlertItem',
  component: AlertItem,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <Provider store={noopStore}>
        <div className="container">
          <Story />
        </div>
      </Provider>
    ),
  ],
  argTypes: {
    type: {
      control: 'select',
      options: ['info', 'success', 'warning', 'danger'] satisfies Alert['type'][],
    },
    title: { control: 'text', description: 'Leave empty for a message-only alert' },
    message: { control: 'text' },
    errorNumber: { control: 'number' },
    showIcon: { control: 'boolean' },
  },
  args: {
    type: 'info',
    title: 'Heads up',
    message: 'Something you might want to know about.',
    errorNumber: undefined,
    showIcon: false,
  },
  render: ({ type, title, message, errorNumber, showIcon }) => (
    <AlertItem
      id="1"
      type={type}
      title={title}
      message={message}
      errorNumber={errorNumber == null || Number.isNaN(Number(errorNumber)) ? undefined : Number(errorNumber)}
      icon={showIcon ? faCircleInfo : undefined}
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

export const WithIcon: Story = {
  args: { title: 'New feature available', message: 'Check out the latest additions.', showIcon: true },
};

export const MessageOnly: Story = {
  args: { title: '', message: 'A short notice without a title.' },
};

// rawMessage takes an arbitrary ReactNode, so richer content needs no component change.
export const RichMessage: Story = {
  render: ({ type, title }) => (
    <AlertItem
      id="1"
      type={type}
      title={title}
      rawMessage={
        <span>
          We couldn&apos;t upload your file.{' '}
          <a href="/" className="link">
            Try again
          </a>
        </span>
      }
    />
  ),
  args: { type: 'danger', title: 'Upload failed' },
};
