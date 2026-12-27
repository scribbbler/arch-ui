import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, Badge } from '@superuikit/components';

const meta = {
  title: 'Indicators and Status/Badge',
  component: Badge,
  args: {
    children: 'Badge',
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {
  args: { variant: 'neutral', children: 'Neutral' },
};

export const Info: Story = {
  args: { variant: 'info', children: 'Info' },
};

export const Success: Story = {
  args: { variant: 'success', children: 'Success' },
};

export const Warning: Story = {
  args: { variant: 'warning', children: 'Warning' },
};

export const Danger: Story = {
  args: { variant: 'danger', children: 'Danger' },
};

export const SizeSmall: Story = {
  args: { size: 'small', children: '3' },
};

export const SizeMedium: Story = {
  args: { size: 'medium', children: 'Medium' },
};

export const DotMode: Story = {
  args: { dot: true, variant: 'danger', 'aria-label': 'Error status', children: undefined },
};

export const DotWithLabel: Story = {
  args: { dot: true, variant: 'success', children: 'Online' },
};

export const Accessibility: Story = {
  name: 'Accessibility',
  args: {
    dot: true,
    variant: 'danger',
    'aria-label': 'Unread errors',
    children: undefined,
  },
  parameters: {
    docs: {
      description: {
        story: 'When using dot mode without children, provide aria-label so screen readers can convey meaning. The component sets role="img" automatically in this case.',
      },
    },
  },
};

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-component-large)' } as const;
const box = { position: 'relative', display: 'inline-flex' } as const;

export const Emphasis: Story = {
  render: () => (
    <>
      {(['soft', 'strong'] as const).map((emphasis) => (
        <div key={emphasis} style={{ ...row, marginBlockEnd: 'var(--spacing-component-small)' }}>
          {(['neutral', 'info', 'success', 'warning', 'danger'] as const).map((variant) => (
            <Badge key={variant} variant={variant} emphasis={emphasis}>{variant}</Badge>
          ))}
        </div>
      ))}
    </>
  ),
};

export const LargeNumbers: Story = {
  render: () => (
    <div style={row}>
      <Badge max={99} label="7 unread messages">{7}</Badge>
      <Badge max={99} label="120 unread messages">{120}</Badge>
      <Badge max={999} label="4200 unread messages" variant="danger" emphasis="strong">{4200}</Badge>
    </div>
  ),
};

export const OnAnAvatar: Story = {
  render: () => (
    <div style={{ ...row, padding: 'var(--spacing-component-medium)' }}>
      {(['topRight', 'bottomRight', 'topLeft', 'bottomLeft'] as const).map((placement) => (
        <span key={placement} style={box}>
          <Avatar name="Ada Park" />
          <Badge placement={placement} anchorShape="circle" emphasis="strong" variant="danger" label="3 unread">{3}</Badge>
        </span>
      ))}
      <span style={box}>
        <Avatar name="Ada Park" shape="square" />
        <Badge placement="topRight" emphasis="strong" variant="info" label="3 unread">{3}</Badge>
      </span>
      <span style={box}>
        <Avatar name="Ada Park" shape="square" />
        <Badge placement="topRight" offset={[-6, 6]} emphasis="strong" variant="info" label="3 unread">{3}</Badge>
      </span>
    </div>
  ),
};

const PLACES = ['topLeft', 'top', 'topRight', 'right', 'bottomRight', 'bottom', 'bottomLeft', 'left'] as const;

export const Places: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-xlarge)', justifyItems: 'start' }}>
      {[false, true].map((isInside) => (
        <div
          key={String(isInside)}
          style={{
            position: 'relative',
            inlineSize: 'var(--size-container-xsmall)',
            blockSize: 'var(--size-container-xxsmall)',
            borderRadius: 'var(--radius-component-medium)',
            background: 'var(--color-background-muted)',
          }}
        >
          {PLACES.map((place, index) => (
            <Badge key={place} placement={place} isInside={isInside} variant="info" emphasis="strong">
              {index + 1}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};
