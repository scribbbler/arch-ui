import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Tabs } from '@superuikit/components';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';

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
    const [value, setValue] = useState('projects');
    return (
      <Tabs
        aria-label="Workspace"
        isAnimated
        activation="manual"
        activeValue={value}
        onChange={setValue}
        endContent={<Button kind="secondary" size="compact">Add</Button>}
        tabs={[
          { value: 'projects', label: 'Projects', description: '12 this week', content: 'Projects' },
          { value: 'members', label: 'Members', description: '4 people', content: 'Members' },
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

export const WithIcons: Story = {
  args: {
    tabs: [
      { label: 'Folders', value: 'folders', content: <p>24 folders</p>, artwork: <FolderIcon />, activeArtwork: <FolderIcon filled /> },
      { label: 'Reports', value: 'reports', content: <p>8 reports</p>, artwork: <DescriptionIcon />, activeArtwork: <DescriptionIcon filled /> },
      { label: 'People', value: 'people', content: <p>4 people</p>, artwork: <GroupIcon />, activeArtwork: <GroupIcon filled /> },
    ],
  },
};
