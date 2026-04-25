import DesignSystemPage from './DesignSystemPage';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Design System/Overview',
  tags: ['!autodocs'],
  component: DesignSystemPage,
  parameters: {
    layout: 'fullscreen',
    controls: {
      disableSaveFromUI: true,
    },
  },
} satisfies Meta<typeof DesignSystemPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {};
