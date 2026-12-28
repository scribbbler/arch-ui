import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ButtonDock, Button, Link } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/ButtonDock',
  component: ButtonDock,
  argTypes: {
    position: { control: 'select', options: ['fixed', 'sticky'] },
  },
  args: {
    position: 'fixed',
  },
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof ButtonDock>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Default ────────────────────────────────────────────────────────────────── */

export const Default: Story = {
  render: (args) => (
    <div style={{ minHeight: '200vh', padding: '2rem' }}>
      <p>Scroll down to see the ButtonDock fixed to the bottom.</p>
      <ButtonDock
        {...args}
        primaryAction={<Button kind="primary">Submit</Button>}
      />
    </div>
  ),
};

/* ─── WithSecondary ──────────────────────────────────────────────────────────── */

export const WithSecondary: Story = {
  render: (args) => (
    <div style={{ minHeight: '200vh', padding: '2rem' }}>
      <p>ButtonDock with primary and secondary actions.</p>
      <ButtonDock
        {...args}
        primaryAction={<Button kind="primary">Save</Button>}
        secondaryAction={<Button kind="secondary">Save Draft</Button>}
      />
    </div>
  ),
};

/* ─── WithDismiss ────────────────────────────────────────────────────────────── */

export const WithDismiss: Story = {
  render: (args) => (
    <div style={{ minHeight: '200vh', padding: '2rem' }}>
      <p>ButtonDock with primary, secondary, and dismiss actions.</p>
      <ButtonDock
        {...args}
        primaryAction={<Button kind="primary">Confirm</Button>}
        secondaryAction={<Button kind="secondary">Back</Button>}
        dismissAction={<Link href="#">Cancel</Link>}
      />
    </div>
  ),
};

/* ─── Sticky ─────────────────────────────────────────────────────────────────── */

export const Sticky: Story = {
  args: {
    position: 'sticky',
  },
  render: (args) => (
    <div style={{ height: '400px', overflow: 'auto', border: '1px solid #ccc' }}>
      <div style={{ minHeight: '800px', padding: '2rem' }}>
        <p>Scroll inside this container to see the sticky ButtonDock.</p>
        <div style={{ height: '600px' }} />
        <ButtonDock
          {...args}
          primaryAction={<Button kind="primary">Submit</Button>}
          secondaryAction={<Button kind="secondary">Cancel</Button>}
        />
      </div>
    </div>
  ),
};

/** The dock leaves room for itself, so the last line of the page can always be read. */
export const AtTheEndOfAPage: Story = {
  args: { position: 'sticky' },
  render: (args) => (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, padding: 'var(--spacing-component-large)' }}>
        {Array.from({ length: 30 }, (_, index) => <p key={index}>Order {index + 1}</p>)}
        <p>This is the last line of the page.</p>
      </div>
      <ButtonDock {...args} primaryAction={<Button>Place order</Button>} />
    </div>
  ),
};

export const WithNote: Story = {
  args: {
    position: 'sticky',
    note: 'You can cancel for free until Friday.',
    primaryAction: <Button fullWidth>Place order</Button>,
    secondaryAction: <Button kind="secondary" fullWidth>Save for later</Button>,
  },
};

export const FourActions: Story = {
  args: {
    position: 'sticky',
    primaryAction: <Button>Send invoice</Button>,
    secondaryAction: <Button kind="secondary">Save</Button>,
    moreActions: [<Button key="print" kind="secondary">Print the label</Button>, <Button key="share" kind="secondary">Share</Button>],
  },
};
