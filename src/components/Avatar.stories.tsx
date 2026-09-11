import Avatar from './Avatar';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    alt: 'Taylor Swift',
    url: 'https://lastfm.freetls.fastly.net/i/u/174s/59959674a600a8e778205a6053a406eb.jpg',
    size: 'md',
    isArtist: false,
  },
  argTypes: {
    size: { control: { type: 'inline-radio' }, options: ['sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const NoImage: Story = {
  args: { url: null },
};

export const Artist: Story = {
  args: { isArtist: true },
};

export const BrokenImage: Story = {
  args: { url: 'https://lastfm.freetls.fastly.net/i/u/174s/does-not-exist.jpg' },
};
