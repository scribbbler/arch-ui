/* The live examples on the page of Side navigation. */
import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SideNavigation, type SideNavItem, type SideNavigationProps } from '../../../../packages/components/src/SideNavigation';
import { Stack } from '../../../../packages/components/src/Stack';
import './side-navigation.css';

const PLACES: SideNavItem[] = [
  { itemId: 'home', title: 'Home', icon: <HomeIcon />, activeIcon: <HomeIcon filled /> },
  {
    itemId: 'projects',
    title: 'Projects',
    icon: <FolderIcon />,
    activeIcon: <FolderIcon filled />,
    badge: 12,
    subNav: [
      { itemId: 'website', title: 'Website' },
      { itemId: 'report', title: 'Yearly report' },
    ],
  },
  { itemId: 'people', title: 'People', icon: <PersonIcon />, activeIcon: <PersonIcon filled /> },
];

/** A menu with a group. It fills the height it gets. */
export function Side(props: SideNavigationProps): React.ReactElement {
  const [id, setId] = useState('website');
  return (
    <Box width={props.collapsed ? 'size-control-xlarge' : 'size-container-xsmall'} height="size-container-xsmall">
      <SideNavigation aria-label="Example" items={PLACES} activeItemId={id} onChange={setId} {...props} />
    </Box>
  );
}

const MANY = Array.from({ length: 40 }, (_, index) => ({
  itemId: index === 20 ? 'website' : `project-${index}`,
  title: `Project ${index + 1}`,
}));

export const LongMenu = () => <Side aria-label="Long example" items={MANY} header="My app" footer="Settings" />;

const TEAM: SideNavItem[] = [
  { itemId: 'today', title: 'Today', icon: <HomeIcon />, activeIcon: <HomeIcon filled /> },
  { itemId: 'dates', title: 'Calendar', icon: <CalendarMonthIcon />, activeIcon: <CalendarMonthIcon filled /> },
  {
    itemId: 'files',
    title: 'Files',
    icon: <FolderIcon />,
    activeIcon: <FolderIcon filled />,
    subNav: [
      { itemId: 'contracts', title: 'Contracts' },
      { itemId: 'invoices', title: 'Invoices' },
    ],
  },
];

const TEXTS: Record<string, [title: string, text: string]> = {
  today: ['Today', 'Two tasks are due, and one meeting starts at 2 PM.'],
  dates: ['Calendar', 'The next free day is Thursday.'],
  files: ['Files', 'Contracts and invoices of this year.'],
  contracts: ['Contracts', 'Three contracts, all signed.'],
  invoices: ['Invoices', 'Four invoices are open. The oldest one is from March.'],
};

/** A menu beside the page it changes. */
export function TeamSpace(): React.ReactElement {
  const [id, setId] = useState('invoices');
  const [title, text] = TEXTS[id];
  return (
    <Inline gap="spacing-component-xlarge" align="start" wrap={{ base: true, medium: false }}>
      <Box width="size-container-xsmall" height="size-container-medium" className="docs-side-menu">
        <SideNavigation
          aria-label="Team space"
          items={TEAM}
          activeItemId={id}
          onChange={setId}
          header="Blue Door"
          footer={
            <>
              <strong>Ada Reed</strong>
              <br />
              ada@example.com
            </>
          }
        />
      </Box>
      <Stack gap="spacing-component-small">
        <Label size="large">{title}</Label>
        <Paragraph>{text}</Paragraph>
      </Stack>
    </Inline>
  );
}
