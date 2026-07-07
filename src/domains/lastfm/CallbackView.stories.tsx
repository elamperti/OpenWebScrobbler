import { fn } from 'storybook/test';

import { CallbackView } from './CallbackView';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta: Meta<typeof CallbackView> = {
  title: 'Views/Callbacks/LastfmCallbackView',
  component: CallbackView,
  tags: ['!autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  args: {
    showTurnstileStep: false,
    turnstileStep: {},
    authStep: {},
    userStep: {},
    settingsStep: {},
    tryAgainHref: '#',
    onTryAgain: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof CallbackView>;

// Turnstile passed, Last.fm validation in flight, later steps still waiting.
export const InProgress: Story = {
  args: {
    showTurnstileStep: true,
    turnstileStep: { isDone: true },
    authStep: { isLoading: true },
  },
};

// Every step resolved, just before the app redirects the user home.
export const AllDone: Story = {
  args: {
    showTurnstileStep: true,
    turnstileStep: { isDone: true },
    authStep: { isDone: true },
    userStep: { isDone: true },
    settingsStep: { isDone: true },
  },
};

// Last.fm rejected the token; shows the code/details error and a retry link.
export const Rejected: Story = {
  args: {
    authStep: { isError: true },
    userStep: { isDone: true },
    settingsStep: { isDone: true },
    validationError: { code: 14, message: 'This token has not been authorized' },
    showTryAgain: true,
  },
};

// Token validated but a later fetch failed; generic error with a retry link.
export const LoginError: Story = {
  args: {
    authStep: { isDone: true },
    userStep: { isError: true },
    settingsStep: {},
    showGenericError: true,
    showTryAgain: true,
  },
};
