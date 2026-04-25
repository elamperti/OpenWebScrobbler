import { useState } from 'react';

import { TabItem, Tabs } from './Tabs';

import type { Meta, StoryObj } from '@storybook/react-vite';

function TabsDemo() {
  const [activeTab, setActiveTab] = useState('tab1');
  return (
    <Tabs activeTab={activeTab} onTabChange={setActiveTab}>
      {' '}
      <TabItem id="tab1">Tab 1</TabItem>
      <TabItem id="tab2">Tab 2</TabItem>
      <TabItem id="tab3" disabled>
        Tab 3 (disabled)
      </TabItem>
    </Tabs>
  );
}

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  args: {
    activeTab: 'tab1',
    onTabChange: () => {},
    children: null,
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <TabsDemo {...args} />,
};
