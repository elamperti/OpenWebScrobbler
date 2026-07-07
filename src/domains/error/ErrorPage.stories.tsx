import { fn } from 'storybook/test';

import ErrorPage from './ErrorPage';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta<typeof ErrorPage> = {
  title: 'Views/Error/ErrorPage',
  component: ErrorPage,
  tags: ['!autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    error: new Error('Cannot read properties of undefined (reading "aFakeErrorMessage")'),
    eventId: 'abcdef123456',
    resetError: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof ErrorPage>;

export const Default: Story = {};
