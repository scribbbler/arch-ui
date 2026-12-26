import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Accordion } from '@superuikit/components';

const sampleItems = [
  { title: 'What is Super UI?', content: 'Super UI is a design system for building consistent interfaces.' },
  { title: 'How do I install it?', content: 'Run pnpm add @superuikit/components to get started.' },
  { title: 'Is it accessible?', content: 'Yes, all components follow WAI-ARIA authoring practices.' },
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
        <button onClick={() => setOpen(['0', '1', '2'])}>Open all</button>
        <Accordion {...args} expanded={open} onChange={setOpen} />
      </>
    );
  },
};

export const Compact: Story = {
  args: { items: sampleItems, size: 'compact', defaultExpanded: [0] },
};

export const Inset: Story = {
  args: { items: sampleItems, variant: 'inset', defaultExpanded: [1] },
};

export const CompactInset: Story = {
  args: { items: sampleItems, size: 'compact', variant: 'inset' },
};
