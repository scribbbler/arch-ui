import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Layout, LayoutHeader, LayoutSidebar, LayoutContent, LayoutFooter } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/Layout',
  component: Layout,
} satisfies Meta<typeof Layout>;

export default meta;
type Story = StoryObj<typeof meta>;

const sectionStyle = (bg: string): React.CSSProperties => ({
  padding: '16px',
  backgroundColor: bg,
  color: 'var(--color-text-default)',
});

export const Default: Story = {
  render: () => (
    <Layout>
      <LayoutHeader>
        <div style={sectionStyle('var(--color-background-subtle)')}>Header</div>
      </LayoutHeader>
      <LayoutSidebar>
        <div style={sectionStyle('var(--color-background-muted)')}>Sidebar</div>
      </LayoutSidebar>
      <LayoutContent>
        <div style={sectionStyle('var(--color-background-default)')}>Main Content</div>
      </LayoutContent>
      <LayoutFooter>
        <div style={sectionStyle('var(--color-background-subtle)')}>Footer</div>
      </LayoutFooter>
    </Layout>
  ),
};

export const NoSidebar: Story = {
  render: () => (
    <Layout>
      <LayoutHeader>
        <div style={sectionStyle('var(--color-background-subtle)')}>Header</div>
      </LayoutHeader>
      <LayoutContent>
        <div style={sectionStyle('var(--color-background-default)')}>
          Main Content (full width, no sidebar)
        </div>
      </LayoutContent>
      <LayoutFooter>
        <div style={sectionStyle('var(--color-background-subtle)')}>Footer</div>
      </LayoutFooter>
    </Layout>
  ),
};

const page = (sidebar?: string) => (
  <>
    <LayoutHeader>Kiln Street</LayoutHeader>
    {sidebar && <LayoutSidebar>{sidebar}</LayoutSidebar>}
    <LayoutContent>
      <div style={sectionStyle('var(--color-background-muted)')}>The classes of this week</div>
    </LayoutContent>
    <LayoutFooter>Open until 8</LayoutFooter>
  </>
);

export const FluidMargins: Story = { args: { margins: 'fluid', children: page() } };

export const FixedMargins: Story = { args: { margins: 'fixed', children: page() } };

export const StackedOnAPhone: Story = { args: { margins: 'fluid', stackBelow: 'large', children: page('Classes, Shop, About us') } };
