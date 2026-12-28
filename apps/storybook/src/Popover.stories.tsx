import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Paragraph, Heading, Button, Popover } from '@superuikit/components';

const deliveryNote = (
  <div className="superui-popover__padding" style={{ display: 'grid', gap: 'var(--spacing-component-large)', justifyItems: 'start', maxInlineSize: '280px' }}>
    <div style={{ display: 'grid', gap: 'var(--spacing-component-xsmall)' }}>
      <Heading level={3} size="xsmall">Order before noon</Heading>
      <Paragraph size="small">Orders placed before noon leave the same day. Later ones leave the next morning.</Paragraph>
    </div>
    <Button size="small">See delivery days</Button>
  </div>
);

function PopoverDemo(props: Omit<React.ComponentProps<typeof Popover>, 'children' | 'isOpen' | 'onClose' | 'content'> & { content?: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div style={{ padding: '6rem', display: 'flex', justifyContent: 'center' }}>
      <Popover
        {...props}
        content={props.content ?? deliveryNote}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      >
        <Button kind="secondary" size="small" onClick={() => setIsOpen((o) => !o)}>Delivery</Button>
      </Popover>
    </div>
  );
}

const meta = {
  title: 'Containers and Layout/Popover',
  component: Popover,
  render: (args) => <PopoverDemo {...args} />,
} satisfies Meta<typeof Popover>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Bottom: Story = {
  args: { position: 'bottom' },
};

export const Top: Story = {
  args: { position: 'top' },
};

export const Start: Story = {
  args: { position: 'start' },
};

export const End: Story = {
  args: { position: 'end' },
};

/** People can use the page while this one is open. It lines up with the start of its button. */
export const BesideThePage: Story = {
  args: { isBlocking: false, closeOnOutsideClick: false, align: 'start' },
};

export const WithArrow: Story = {
  args: { showArrow: true },
};
