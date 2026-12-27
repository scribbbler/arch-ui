import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Drawer, Paragraph } from '@superuikit/components';

function DrawerDemo(props: React.ComponentProps<typeof Drawer>) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" onClick={() => setIsOpen(true)}>Open the drawer</Button>
      <Drawer {...props} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        {props.title ? (
          <Paragraph>12 orders are waiting for a delivery day.</Paragraph>
        ) : (
          <div style={{ display: 'grid', gap: 'var(--spacing-component-large)', justifyItems: 'start', padding: 'var(--spacing-component-xlarge)' }}>
            <Paragraph>12 orders are waiting for a delivery day.</Paragraph>
            <Button kind="secondary" size="small" onClick={() => setIsOpen(false)}>Close</Button>
          </div>
        )}
      </Drawer>
    </>
  );
}

const meta = {
  title: 'Containers and Layout/Drawer',
  component: Drawer,
  render: (args) => <DrawerDemo {...args} />,
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const End: Story = {
  args: { position: 'end', 'aria-label': 'Navigation drawer' },
};

export const Start: Story = {
  args: { position: 'start', 'aria-label': 'Navigation drawer' },
};

export const Top: Story = {
  args: { position: 'top', size: '12rem', 'aria-label': 'Top drawer' },
};

export const Bottom: Story = {
  args: { position: 'bottom', size: '12rem', 'aria-label': 'Bottom drawer' },
};

export const CustomSize: Story = {
  args: { position: 'end', size: '30rem', 'aria-label': 'Wide drawer' },
};

export const HeaderAndFooter: Story = {
  args: { isOpen: false, onClose: () => {}, title: 'Filter orders', footer: <Button>Show 12 orders</Button> },
};

export const NextToThePage: Story = {
  args: { isOpen: false, onClose: () => {}, title: 'Filter orders', isBlocking: false },
};

export const UnsavedChanges: Story = {
  args: { isOpen: false, onClose: () => {}, title: 'Edit report', hasUnsavedChanges: true },
};
