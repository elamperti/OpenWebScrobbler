import { fn } from 'storybook/test';

import { sampleScrobble } from '../../storyFixtures';
import { ScrobbleContextMenu } from './ScrobbleContextMenu';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Scrobble/Atoms/ContextMenu',
  component: ScrobbleContextMenu,
  parameters: { layout: 'centered' },
  args: {
    scrobble: sampleScrobble,
    scrobbleAgain: fn(),
    onScrobble: fn(),
    keepScrobbleTimestamp: false,
  },
  argTypes: {
    scrobble: { table: { disable: true } },
  },
  // The toggle is normally opacity-0 until its parent `.group` (the card/row) is
  // hovered; force it visible here, and leave room for the menu to open downward.
  decorators: [
    (Story) => (
      <div className="group pb-52 flex justify-end [&_.btn-more]:opacity-100!" style={{ width: 240 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrobbleContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Without onScrobble the "Copy to editor" action is hidden.
export const WithoutClone: Story = {
  args: { onScrobble: undefined },
};

// An errored scrobble disables the "Scrobble again" action.
export const Errored: Story = {
  args: { scrobble: { ...sampleScrobble, status: 'error' } },
};
