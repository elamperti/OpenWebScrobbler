import { useState } from 'react';

import { sampleTracks, withScrobbleProviders } from '../storyFixtures';
import { TrackList } from './TrackList';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Track, TrackID } from 'utils/types/track';

const multiDiscTracks: Track[] = [
  ...sampleTracks.slice(0, 3).map((t) => ({ ...t, disc: { number: 1, title: '' } })),
  ...sampleTracks.slice(3).map((t) => ({ ...t, disc: { number: 2, title: '' } })),
];

const meta = {
  title: 'Components/Scrobble/TrackList',
  component: TrackList,
  parameters: { layout: 'padded' },
  args: {
    title: 'Rumours',
    tracks: sampleTracks,
  },
  argTypes: {
    tracks: { table: { disable: true } },
    selected: { table: { disable: true } },
    empty: { table: { disable: true } },
    children: { table: { disable: true } },
  },
  decorators: [
    withScrobbleProviders,
    (Story) => (
      <div style={{ maxWidth: 520 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TrackList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Checkboxes appear when onSelect is provided.
export const Selectable: Story = {
  render: (args) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [selected, setSelected] = useState<Set<TrackID>>(new Set(['2']));
    return (
      <TrackList
        {...args}
        selected={selected}
        onSelect={(id, newValue) =>
          setSelected((prev) => {
            const next = new Set(prev);
            if (newValue) next.add(id);
            else next.delete(id);
            return next;
          })
        }
      />
    );
  },
};

// A title plus a toolbar slot holding the cleanup-pattern filter.
export const WithToolbarFilter: Story = {
  args: {
    children: (
      <TrackList.Toolbar>
        <TrackList.Filter />
      </TrackList.Toolbar>
    ),
  },
};

export const MultiDisc: Story = {
  args: { tracks: multiDiscTracks },
};

export const Empty: Story = {
  args: { tracks: [], empty: <p className="text-base-content/60">No tracks found.</p> },
};
