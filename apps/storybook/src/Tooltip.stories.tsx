import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tooltip } from '@superuikit/components';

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
    content: 'Tooltip on top',
    position: 'top',
    children: <button>Hover me</button>,
  },
};

export const Bottom: Story = {
  args: {
    content: 'Tooltip on bottom',
    position: 'bottom',
    children: <button>Hover me</button>,
  },
};

export const Start: Story = {
  args: {
    content: 'Tooltip on start',
    position: 'start',
    children: <button>Hover me</button>,
  },
};

export const End: Story = {
  args: {
    content: 'Tooltip on end',
    position: 'end',
    children: <button>Hover me</button>,
  },
};

export const NoDelay: Story = {
  args: {
    content: 'Instant tooltip',
    position: 'top',
    delay: 0,
    children: <button>Hover me (no delay)</button>,
  },
};

export const LongDelay: Story = {
  args: {
    content: 'Delayed tooltip',
    position: 'top',
    delay: 1000,
    children: <button>Hover me (1s delay)</button>,
  },
};

export const WithArrow: Story = {
  args: { content: 'Download as PDF', showArrow: true, delay: 0, children: <button>Hover or hold me</button> },
};

export const ShownByTheApp: Story = {
  args: { content: 'New: share reports here', defaultIsOpen: true, hasCloseButton: true, showArrow: true, position: 'bottom', children: <button>Reports</button> },
};

/** Closes after five seconds, but waits while you point at it. */
export const HidesAfterAWhile: Story = {
  args: { content: 'Drag to change the order', defaultIsOpen: true, hideAfter: 5000, children: <button>Folder 2</button> },
};

export const LinesUpWithAnEnd: Story = {
  args: { content: '', children: <span /> },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4rem' }}>
      {(['top', 'bottom', 'start', 'end'] as const).flatMap((position) =>
        (['start', 'center', 'end'] as const).map((align) => (
          <Tooltip key={position + align} content="Download as PDF" showArrow position={position} align={align} delay={0}>
            <button style={{ inlineSize: '12rem', blockSize: '4rem' }}>{position}, {align}</button>
          </Tooltip>
        ))
      )}
    </div>
  ),
};
