import { icons } from '../utils/icons';

import Icon from './Icon';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { IconName } from '../utils/icons';

const iconNames = Object.keys(icons) as IconName[];

const meta = {
  title: 'Components/Icon',
  component: Icon,
  args: {
    icon: 'album',
    size: '2x',
  },
  argTypes: {
    icon: { control: { type: 'select' }, options: iconNames },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllIcons: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
      {iconNames.map((name) => (
        <div key={name} style={{ textAlign: 'center', width: '5rem' }}>
          <Icon icon={name} size="2x" />
          <div style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}>{name}</div>
        </div>
      ))}
    </div>
  ),
};
