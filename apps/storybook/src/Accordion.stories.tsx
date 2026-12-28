import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Accordion, Button } from '@superuikit/components';

const sampleItems = [
  { title: 'When does my order arrive?', content: 'Most orders arrive within three working days. You get an email with a link to follow the parcel as soon as it leaves.' },
  { title: 'Can I change the address?', content: 'Yes, until the parcel leaves. Open the order, then choose Change address.' },
  { title: 'How do I send something back?', content: 'Print the label from your orders and hand in the parcel within 30 days. We return the money the day it gets here.' },
];

const meta = {
  title: 'Content Display/Accordion',
  component: Accordion,
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  args: { items: sampleItems },
};

export const Multiple: Story = {
  args: { items: sampleItems, allowMultiple: true },
};

export const DefaultExpanded: Story = {
  args: { items: sampleItems, defaultExpanded: [0] },
};

export const MultipleDefaultExpanded: Story = {
  args: { items: sampleItems, allowMultiple: true, defaultExpanded: [0, 2] },
};

export const ArrowAtTheStart: Story = {
  args: { items: sampleItems, arrowPlacement: 'start', defaultExpanded: [0] },
};

/** The app keeps what is open, so a button outside can open everything. */
export const OpenAll: Story = {
  args: { items: sampleItems, allowMultiple: true },
  render: function OpenAll(args) {
    const [open, setOpen] = React.useState<string[]>([]);
    return (
      <>
        <Button kind="secondary" size="small" onClick={() => setOpen(['0', '1', '2'])}>Open all</Button>
        <Accordion {...args} expanded={open} onChange={setOpen} />
      </>
    );
  },
};

export const Compact: Story = {
  args: { items: sampleItems, density: 'compact', defaultExpanded: [0] },
};

export const Inset: Story = {
  args: { items: sampleItems, variant: 'inset', defaultExpanded: [1] },
};

export const CompactInset: Story = {
  args: { items: sampleItems, density: 'compact', variant: 'inset' },
};
