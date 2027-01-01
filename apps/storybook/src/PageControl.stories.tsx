import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { PageControl } from '@superuikit/components';

const meta = {
  title: 'Navigation/PageControl',
  component: PageControl,
  argTypes: {
    numPages: { control: 'number' },
    currentPage: { control: 'number' },
    size: { control: 'select', options: ['small', 'medium'] },
  },
} satisfies Meta<typeof PageControl>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    numPages: 5,
    currentPage: 0,
    onChange: () => {},
  },
  render: function Render(args) {
    const [page, setPage] = useState(args.currentPage);
    return <PageControl {...args} currentPage={page} onChange={setPage} />;
  },
};

export const FivePages: Story = {
  args: {
    numPages: 5,
    currentPage: 2,
    size: 'medium',
    onChange: () => {},
  },
  render: function Render(args) {
    const [page, setPage] = useState(args.currentPage);
    return <PageControl {...args} currentPage={page} onChange={setPage} />;
  },
};

export const ManyPages: Story = {
  args: { numPages: 20, currentPage: 8, maxDots: 7, hasBackground: true, onChange: () => {} },
  render: function Render(args) {
    const [page, setPage] = useState(args.currentPage);
    return <PageControl {...args} currentPage={page} onChange={setPage} />;
  },
};

export const Disabled: Story = {
  args: { numPages: 5, currentPage: 1, disabled: true, onChange: () => {} },
};

/** It keeps the page itself, and stays the same when the theme changes. */
export const LargeOnADarkBackground: Story = {
  args: { numPages: 5, size: 'large', theme: 'dark', defaultPage: 2 },
  decorators: [
    (StoryComponent) => (
      <div data-theme="dark" style={{ inlineSize: 'fit-content', padding: 'var(--spacing-component-large)', background: 'var(--color-background-default)' }}>
        <StoryComponent />
      </div>
    ),
  ],
};
