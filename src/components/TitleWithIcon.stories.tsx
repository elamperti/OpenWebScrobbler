import { faCompactDisc } from '@fortawesome/free-solid-svg-icons';

import TitleWithIcon from './TitleWithIcon';

import type { Meta, StoryObj } from '@storybook/react-vite';

const meta = {
  title: 'Components/TitleWithIcon',
  component: TitleWithIcon,
  args: {
    i18nKey: 'scrobbleSongs',
    icon: faCompactDisc,
    level: 2,
  },
  argTypes: {
    level: { control: { type: 'inline-radio' }, options: [2, 3, 4, 5, 6] },
    icon: { table: { disable: true } },
  },
} satisfies Meta<typeof TitleWithIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SmallerHeading: Story = {
  args: { level: 3 },
};
