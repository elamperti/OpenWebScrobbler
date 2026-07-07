import { fn } from 'storybook/test';

import { sampleScrobble, withScrobbleProviders } from '../storyFixtures';
import { ScrobbleCard } from './ScrobbleCard';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Scrobble/Card',
  component: ScrobbleCard,
  parameters: { layout: 'padded' },
  args: {
    scrobble: sampleScrobble,
    cloneScrobbleTo: fn(),
  },
  argTypes: {
    scrobble: { table: { disable: true } },
  },
  decorators: [
    withScrobbleProviders,
    (Story) => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrobbleCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Success: Story = {};

export const Queued: Story = {
  args: { scrobble: { ...sampleScrobble, status: 'queued' } },
};

export const NoAlbum: Story = {
  args: { scrobble: { ...sampleScrobble, album: '', albumArtist: '', cover: undefined } },
};

export const Errored: Story = {
  args: {
    scrobble: { ...sampleScrobble, status: 'error', errorMessage: 'Track rejected by Last.fm' },
  },
};
