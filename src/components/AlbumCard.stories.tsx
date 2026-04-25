import AlbumCard from './AlbumCard';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { AlbumCover } from 'utils/types/album';

const sampleCover: AlbumCover = {
  sm: 'https://lastfm.freetls.fastly.net/i/u/174s/f2f83759a50360ff954861c223a5e777.jpg',
  lg: 'https://lastfm.freetls.fastly.net/i/u/300x300/f2f83759a50360ff954861c223a5e777.jpg',
};

const meta = {
  title: 'Components/AlbumCard',
  component: AlbumCard,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    background: sampleCover,
    sizes: { sm: 174, lg: 300 },
    name: 'Evermore',
    artist: 'Taylor Swift',
  },
  argTypes: {
    background: { table: { disable: true } },
    sizes: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 200 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AlbumCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithYear: Story = {
  args: { year: 2020 },
};

export const NoBackground: Story = {
  args: { background: { sm: '', lg: '' } },
};

export const Empty: Story = {
  args: { background: { sm: '', lg: '' }, name: '', artist: '' },
};
