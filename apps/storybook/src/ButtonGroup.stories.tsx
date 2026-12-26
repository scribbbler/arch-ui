import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ButtonGroup, Button } from '@superuikit/components';

function ButtonGroupDemo(
  props: Omit<React.ComponentProps<typeof ButtonGroup>, 'onChange'> & {
    onChange?: React.ComponentProps<typeof ButtonGroup>['onChange'];
  }
) {
  const [selected, setSelected] = useState<number | number[]>(props.selected ?? 0);

  const handleChange = (_event: React.MouseEvent, index: number) => {
    if (props.mode === 'checkbox') {
      setSelected((prev) => {
        const arr = Array.isArray(prev) ? prev : [];
        return arr.includes(index) ? arr.filter((i) => i !== index) : [...arr, index];
      });
    } else {
      setSelected(index);
    }
  };

  return (
    <ButtonGroup {...props} selected={selected} onChange={handleChange}>
      {props.children}
    </ButtonGroup>
  );
}

const meta = {
  title: 'Buttons/ButtonGroup',
  component: ButtonGroup,
  render: (args) => <ButtonGroupDemo {...args} />,
  argTypes: {
    mode: { control: 'radio', options: ['radio', 'checkbox'] },
    size: { control: 'select', options: ['mini', 'compact', 'default', 'large'] },
    shape: { control: 'radio', options: ['default', 'pill', 'circle', 'square'] },
    kind: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'dangerPrimary', 'dangerSecondary', 'dangerTertiary'],
    },
    disabled: { control: 'boolean' },
  },
  args: {
    kind: 'secondary',
    size: 'default',
    mode: 'radio',
    children: (
      <>
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </>
    ),
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Default ────────────────────────────────────────────────────────────────── */

export const Default: Story = {
  args: {
    selected: 0,
  },
};

/* ─── Radio Mode ─────────────────────────────────────────────────────────────── */

export const RadioMode: Story = {
  args: {
    mode: 'radio',
    selected: 1,
    children: (
      <>
        <Button>Left</Button>
        <Button>Center</Button>
        <Button>Right</Button>
      </>
    ),
  },
};

/* ─── Checkbox Mode ──────────────────────────────────────────────────────────── */

export const CheckboxMode: Story = {
  args: {
    mode: 'checkbox',
    selected: [0, 2],
    children: (
      <>
        <Button>Bold</Button>
        <Button>Italic</Button>
        <Button>Underline</Button>
      </>
    ),
  },
};

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'flex-start' }}>
      {(['mini', 'compact', 'default', 'large'] as const).map((size) => (
        <ButtonGroupDemo key={size} size={size} selected={0} kind="secondary">
          <Button>{size}</Button>
          <Button>Two</Button>
          <Button>Three</Button>
        </ButtonGroupDemo>
      ))}
    </div>
  ),
};

/* ─── Disabled ───────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
  args: {
    disabled: true,
    selected: 1,
    children: (
      <>
        <Button>One</Button>
        <Button>Two</Button>
        <Button>Three</Button>
      </>
    ),
  },
};

const manyButtons = (
  <>
        <Button>Stoneware</Button>
        <Button>Porcelain</Button>
        <Button>Earthenware</Button>
        <Button>Raku</Button>
        <Button>Terracotta</Button>
        <Button>Bone china</Button>
        <Button>Slipware</Button>
        <Button>Majolica</Button>
  </>
);

export const Wraps: Story = { args: { overflow: 'wrap', 'aria-label': 'Clay', children: manyButtons } };
export const Scrolls: Story = { args: { overflow: 'scroll', 'aria-label': 'Clay', children: manyButtons } };
export const OneDisabled: Story = {
  args: {
    children: (
      <>
        <Button>Morning</Button>
        <Button disabled>Afternoon</Button>
        <Button>Evening</Button>
      </>
    ),
  },
};

export const Outlined: Story = {
  args: { isOutlined: true, defaultSelected: 0, children: [<Button key="1">Morning</Button>, <Button key="2">Afternoon</Button>, <Button key="3" disabled>Evening</Button>] },
};

export const NoPadding: Story = {
  args: { kind: 'minimal', children: [<Button key="1">Print</Button>, <Button key="2">Share</Button>, <Button key="3">Copy</Button>] },
};
