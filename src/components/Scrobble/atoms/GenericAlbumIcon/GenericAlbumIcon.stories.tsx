import { GenericAlbumIcon } from './GenericAlbumIcon';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Scrobble/Atoms/GenericAlbumIcon',
  component: GenericAlbumIcon,
  parameters: { layout: 'centered' },
  args: { showLabel: true },
  decorators: [
    (Story) => (
      <div style={{ width: 160, height: 160 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof GenericAlbumIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutLabel: Story = {
  args: { showLabel: false },
};
