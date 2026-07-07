import { faCompactDisc } from '@fortawesome/free-solid-svg-icons';

import FeatureCard from './FeatureCard';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Views/Home/FeatureCard',
  component: FeatureCard,
  parameters: { layout: 'centered' },
  args: {
    href: '/scrobble/album',
    i18nKey: 'scrobbleFromAlbum',
    icon: faCompactDisc,
  },
  argTypes: {
    icon: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FeatureCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
