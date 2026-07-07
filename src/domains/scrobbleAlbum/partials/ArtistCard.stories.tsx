import { fn } from 'storybook/test';

import ArtistCard from './ArtistCard';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Artist } from 'utils/types/artist';

const sampleArtist: Artist = {
  name: 'Taylor Swift',
  url: 'https://www.last.fm/music/Taylor+Swift',
  avatar: {
    sm: 'https://lastfm.freetls.fastly.net/i/u/64s/59959674a600a8e778205a6053a406eb.jpg',
    md: 'https://lastfm.freetls.fastly.net/i/u/174s/59959674a600a8e778205a6053a406eb.jpg',
  },
  mbid: '69158f97-4c07-4c4e-b3ff-c7cd17a02a9a',
};

const meta = {
  title: 'Views/Scrobble Album/ArtistCard',
  component: ArtistCard,
  parameters: { layout: 'centered' },
  args: {
    artist: sampleArtist,
    artistId: 1,
    className: '',
    onClick: fn(),
  },
  argTypes: {
    artist: { table: { disable: true } },
    onClick: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 280 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ArtistCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoAvatar: Story = {
  args: { artist: { ...sampleArtist, avatar: null } },
};
