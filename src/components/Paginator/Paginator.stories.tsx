import { useState } from 'react';

import Paginator from './Paginator';

import type { Meta, StoryObj } from '@storybook/react-vite';

function PaginatorDemo({ currentPage: initialPage, pageCount }: { currentPage: number; pageCount: number }) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  return <Paginator currentPage={currentPage} pageCount={pageCount} onPageChange={setCurrentPage} />;
}

const meta = {
  title: 'Components/Paginator',
  component: Paginator,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    currentPage: 5,
    pageCount: 20,
    onPageChange: () => {},
  },
  render: (args) => <PaginatorDemo {...args} />,
} satisfies Meta<typeof Paginator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FewPages: Story = {
  args: { currentPage: 1, pageCount: 3 },
};
