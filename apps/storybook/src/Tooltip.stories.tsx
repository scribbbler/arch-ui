import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Tooltip } from '@superuikit/components';

const meta = {
  title: 'Messaging/Tooltip',
  component: Tooltip,
  decorators: [
    (Story) => (
      <div style={{ padding: '6rem', display: 'flex', justifyContent: 'center' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Top: Story = {
  args: {
    content: 'Download as PDF',
    position: 'top',
    children: <Button kind="secondary" size="compact">Download</Button>,
  },
};

export const Bottom: Story = {
  args: {
    content: 'Download as PDF',
    position: 'bottom',
    children: <Button kind="secondary" size="compact">Download</Button>,
  },
};

export const Start: Story = {
  args: {
    content: 'Download as PDF',
    position: 'start',
    children: <Button kind="secondary" size="compact">Download</Button>,
  },
};

export const End: Story = {
  args: {
    content: 'Download as PDF',
    position: 'end',
    children: <Button kind="secondary" size="compact">Download</Button>,
  },
};

export const NoDelay: Story = {
  args: {
    content: 'Download as PDF',
    position: 'top',
    delay: 0,
    children: <Button kind="secondary" size="compact">Download</Button>,
  },
};

export const LongDelay: Story = {
  args: {
    content: 'Download as PDF',
    position: 'top',
    delay: 1000,
    children: <Button kind="secondary" size="compact">Download</Button>,
  },
};

export const WithArrow: Story = {
  args: { content: 'Download as PDF', showArrow: true, delay: 0, children: <Button kind="secondary" size="compact">Download</Button> },
};

export const ShownByTheApp: Story = {
  args: { content: 'New: share reports here', defaultIsOpen: true, hasCloseButton: true, showArrow: true, position: 'bottom', children: <Button kind="secondary" size="compact">Reports</Button> },
};

/** Closes after five seconds, but waits while you point at it. */
export const HidesAfterAWhile: Story = {
  args: { content: 'Drag to change the order', defaultIsOpen: true, hideAfter: 5000, children: <Button kind="secondary" size="compact">Folder 2</Button> },
};

export const LinesUpWithAnEnd: Story = {
  args: { content: '', children: <span /> },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(9rem, 1fr))', gap: '3rem' }}>
      {(['top', 'bottom', 'start', 'end'] as const).flatMap((position) =>
        (['start', 'center', 'end'] as const).map((align) => (
          <Tooltip key={position + align} content="Download as PDF" showArrow position={position} align={align} delay={0}>
            <Button kind="secondary" style={{ inlineSize: '9rem' }}>{position}, {align}</Button>
          </Tooltip>
        ))
      )}
    </div>
  ),
};
