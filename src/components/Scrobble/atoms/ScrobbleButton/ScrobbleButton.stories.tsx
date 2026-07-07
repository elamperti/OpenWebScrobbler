import { sampleScrobble, withScrobbleProviders } from '../../storyFixtures';
import { ScrobbleButton } from './ScrobbleButton';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/Scrobble/Atoms/ScrobbleButton',
  component: ScrobbleButton,
  parameters: { layout: 'centered' },
  args: {
    scrobble: sampleScrobble,
    disabled: false,
  },
  argTypes: {
    scrobble: { table: { disable: true } },
  },
  decorators: [withScrobbleProviders],
} satisfies Meta<typeof ScrobbleButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
  args: { disabled: true },
};
