import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tabs } from '@superuikit/components';

const sampleTabs = [
  { label: 'Overview', value: 'overview', content: <p>Overview panel content.</p> },
  { label: 'Settings', value: 'settings', content: <p>Settings panel content.</p> },
  { label: 'Billing', value: 'billing', content: <p>Billing panel content.</p> },
];

const tabsWithDisabled = [
  { label: 'Overview', value: 'overview', content: <p>Overview panel content.</p> },
  { label: 'Settings', value: 'settings', content: <p>Settings panel content.</p>, disabled: true },
  { label: 'Billing', value: 'billing', content: <p>Billing panel content.</p> },
];

function TabsDemo(props: Omit<React.ComponentProps<typeof Tabs>, 'activeValue' | 'onChange'> & { activeValue?: string }) {
  const [active, setActive] = useState(props.activeValue ?? props.tabs[0]?.value ?? '');
  return <Tabs {...props} activeValue={active} onChange={setActive} />;
}

const meta = {
  title: 'Navigation/Tabs',
  component: Tabs,
  render: (args) => <TabsDemo {...args} />,
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = {
  args: { tabs: sampleTabs, variant: 'line' },
};

export const Enclosed: Story = {
  args: { tabs: sampleTabs, variant: 'enclosed' },
};

export const Vertical: Story = {
  args: { tabs: sampleTabs, variant: 'line', orientation: 'vertical' },
};

export const VerticalEnclosed: Story = {
  args: { tabs: sampleTabs, variant: 'enclosed', orientation: 'vertical' },
};

export const WithDisabledTab: Story = {
  args: { tabs: tabsWithDisabled, variant: 'line' },
};

export const RichTabs: Story = {
  args: { tabs: sampleTabs, activeValue: sampleTabs[0].value, onChange: () => {} },
  render: function RichTabsStory() {
    const [value, setValue] = useState('classes');
    return (
      <Tabs
        aria-label="Studio"
        isAnimated
        activation="manual"
        activeValue={value}
        onChange={setValue}
        endContent={<button type="button">Add</button>}
        tabs={[
          { value: 'classes', label: 'Classes', description: '12 this week', content: 'Classes' },
          { value: 'teachers', label: 'Teachers', description: '4 people', content: 'Teachers' },
        ]}
      />
    );
  },
};

/** The tabs keep the open one themselves. */
export const KeepsItself: Story = {
  args: { tabs: sampleTabs },
  render: () => <Tabs aria-label="Account" tabs={sampleTabs} defaultActiveValue="settings" />,
};
