import { AlbumArt } from './AlbumArt';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Scrobble/Atoms/AlbumArt',
  component: AlbumArt,
  parameters: { layout: 'centered' },
  args: {
    src: 'https://lastfm.freetls.fastly.net/i/u/174s/349d64820e124b77cb5275ab03042693.png',
    alt: 'Rumours',
  },
} satisfies Meta<typeof AlbumArt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithCover: Story = {};

export const Placeholder: Story = {
  args: { src: undefined },
};
