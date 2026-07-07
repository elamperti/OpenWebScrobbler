import { fn } from 'storybook/test';

import { sampleScrobbles, withScrobbleProviders } from '../storyFixtures';
import { ScrobbleList } from './ScrobbleList';

import type { Meta, StoryObj } from '@storybook/react-vite';

const emptyState = <p className="text-base-content/60">No scrobbles to show.</p>;

const meta = {
  title: 'Components/Scrobble/ScrobbleList',
  component: ScrobbleList,
  parameters: { layout: 'padded' },
  args: {
    variant: 'menu',
    scrobbles: sampleScrobbles,
    loading: false,
    hideArtist: false,
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['menu', 'button'],
    },
    scrobbles: { table: { disable: true } },
    empty: { table: { disable: true } },
  },
  decorators: [
    withScrobbleProviders,
    (Story) => (
      <div style={{ maxWidth: 520 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrobbleList>;

export default meta;
type Story = StoryObj<typeof meta>;

// Menu variant: each row exposes a status icon and a context menu.
export const Menu: Story = {
  args: { variant: 'menu', onClone: fn() },
};

// Button variant: each row exposes a "Scrobble" button.
export const Button: Story = {
  args: { variant: 'button' },
};

export const HideArtist: Story = {
  args: { variant: 'menu', hideArtist: true },
};

export const Loading: Story = {
  args: { loading: true },
};

export const Empty: Story = {
  args: { scrobbles: [], empty: emptyState },
};
