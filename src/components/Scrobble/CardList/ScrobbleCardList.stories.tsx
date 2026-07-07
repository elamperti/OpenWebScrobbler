import { sampleScrobbles, withScrobbleProviders } from '../storyFixtures';
import { ScrobbleCardList } from './ScrobbleCardList';

import type { Meta, StoryObj } from '@storybook/react-vite';

const emptyState = <p className="text-base-content/60">No scrobbles yet.</p>;

const meta = {
  title: 'Components/Scrobble/CardList',
  component: ScrobbleCardList,
  parameters: { layout: 'padded' },
  args: {
    scrobbles: sampleScrobbles,
    loading: false,
    children: emptyState,
  },
  argTypes: {
    scrobbles: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  decorators: [
    withScrobbleProviders,
    (Story) => (
      <div style={{ maxWidth: 480 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrobbleCardList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Loading: Story = {
  args: { loading: true },
};

export const Empty: Story = {
  args: { scrobbles: [] },
};
