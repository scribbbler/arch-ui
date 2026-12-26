import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  HeaderNavigation,
  HeaderNavigationLeft,
  HeaderNavigationRight,
} from '@superuikit/components';

const meta = {
  title: 'Navigation/HeaderNavigation',
  component: HeaderNavigation,
} satisfies Meta<typeof HeaderNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <HeaderNavigation>
      <HeaderNavigationLeft>
        <a
          href="#"
          style={{
            fontSize: 'var(--typography-scale-heading-xsmall-font-size)',
            fontWeight: 'var(--typography-scale-heading-xsmall-font-weight)',
            lineHeight: 'var(--typography-scale-heading-xsmall-line-height)',
          }}
        >
          Workspace
        </a>
        <a href="#product">Product</a>
        <a href="#pricing">Pricing</a>
        <a href="#help">Help</a>
      </HeaderNavigationLeft>
      <HeaderNavigationRight>
        <Button kind="tertiary" size="compact">Sign in</Button>
        <Button size="compact">Register</Button>
      </HeaderNavigationRight>
    </HeaderNavigation>
  ),
};
