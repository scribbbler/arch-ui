/* The live examples on the page of Page controls. */
import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { PageControl, type PageControlProps } from '../../../../packages/components/src/PageControl';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';
import './page-controls.css';

const nameDots = (pages: string) => ({ pages, page: (number: number, count: number) => `Photo ${number} of ${count}` });

/** A row of dots that people can press. */
export function Dots({
  name = 'Photos of the house',
  start = 1,
  pages = 5,
  ...props
}: { name?: string; start?: number; pages?: number } & Partial<PageControlProps>): React.ReactElement {
  return <PageControl numPages={pages} defaultPage={start} labels={nameDots(name)} {...props} />;
}

/** A surface that is dark in both themes. */
export const OnDark = ({ children }: { children: React.ReactNode }) => (
  <div data-theme="dark">
    <Box padding="spacing-component-large" background="color-background-default" radius="radius-component-medium">
      {children}
    </Box>
  </div>
);

export const DotStates = () => (
  <NamedSamples
    columns={2}
    items={[
      { name: 'Enabled', sample: <Dots name="Dots people can press" /> },
      { name: 'Disabled', sample: <Dots name="Dots that are off" disabled /> },
    ]}
  />
);

const PAGES = [
  { title: 'See your whole week', text: 'All your meetings on one page, from Monday to Sunday.', Icon: CalendarMonthIcon },
  { title: 'Plan with your team', text: 'Find an hour when everyone is free.', Icon: GroupIcon },
  { title: 'Never miss a call', text: 'Get a reminder ten minutes before it starts.', Icon: NotificationsIcon },
];

/** A short introduction, one page at a time, with two buttons and the dots. */
export function Introduction({ name }: { name: string }): React.ReactElement {
  const [page, setPage] = useState(0);
  const { title, text, Icon } = PAGES[page];
  const move = (by: number) => setPage((page + by + PAGES.length) % PAGES.length);
  return (
    <Stack gap="spacing-component-xlarge">
      <div role="status">
        <Stack gap="spacing-component-small" align="center">
          <Icon size={24} />
          <Label size="large">{title}</Label>
          <Paragraph className="docs-introduction-text">{text}</Paragraph>
        </Stack>
      </div>
      <Inline justify="space-between" wrap={false}>
        <Button kind="secondary" shape="circle" aria-label="Page before" startEnhancer={<ChevronLeftIcon />} onClick={() => move(-1)} />
        <PageControl
          numPages={PAGES.length}
          currentPage={page}
          onChange={setPage}
          labels={{ pages: name, page: (number, count) => `Page ${number} of ${count}` }}
        />
        <Button kind="secondary" shape="circle" aria-label="Next page" startEnhancer={<ChevronRightIcon />} onClick={() => move(1)} />
      </Inline>
    </Stack>
  );
}
