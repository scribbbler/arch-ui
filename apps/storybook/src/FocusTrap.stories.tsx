import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, FocusTrap } from '@superuikit/components';

const meta = {
  title: 'Accessibility/FocusTrap',
  component: FocusTrap,
} satisfies Meta<typeof FocusTrap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Active: Story = {
  args: {
    active: true,
    children: (
      <div style={{ padding: 24, border: 'var(--border-width-strong) solid var(--color-border-strong)', borderRadius: 8 }}>
        <p style={{ marginBottom: 12 }}>Focus is trapped within this container. Use Tab to cycle.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-component-sm)' }}>
          <Button kind="secondary" size="compact">First</Button>
          <Button kind="secondary" size="compact">Second</Button>
          <Button kind="secondary" size="compact">Third</Button>
        </div>
      </div>
    ),
  },
};

export const Toggleable: Story = {
  render: () => {
    const [active, setActive] = useState(false);
    return (
      <div>
        <Button kind="secondary" size="compact" onClick={() => setActive(true)} style={{ marginBottom: 16 }}>
          Activate trap
        </Button>
        <FocusTrap active={active}>
          <div style={{ padding: 24, border: active ? 'var(--border-width-strong) solid var(--color-border-strong)' : 'var(--border-width-strong) dashed var(--color-border-default)', borderRadius: 8 }}>
            <p style={{ marginBottom: 12 }}>{active ? 'Trap is active' : 'Trap is inactive'}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-component-sm)' }}>
              <Button kind="secondary" size="compact">Action A</Button>
              <Button kind="secondary" size="compact">Action B</Button>
              <Button kind="secondary" size="compact" onClick={() => setActive(false)}>Deactivate</Button>
            </div>
          </div>
        </FocusTrap>
      </div>
    );
  },
};
