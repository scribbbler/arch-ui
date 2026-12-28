import React from 'react';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Alert } from '../../../../packages/components/src/Alert';
import { BottomNavigation } from '../../../../packages/components/src/BottomNavigation';
import { Box } from '../../../../packages/components/src/Box';
import { Label } from '../../../../packages/components/src/Label';
import { MobileHeader } from '../../../../packages/components/src/MobileHeader';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Zoomed } from '../samples/text-resizing';

const nothing = () => undefined;

const showLesson = (isCut: boolean) => () => (
  <Zoomed>
    <Stack gap="spacing-component-xsmall">
      <Label size="small">4 PM</Label>
      <Paragraph size="small" truncate={isCut}>
        Swimming for beginners
      </Paragraph>
    </Stack>
  </Zoomed>
);

const showNote = (className?: string) => () => (
  <Zoomed>
    <Box border="color-border-default" radius="radius-component-medium" padding="spacing-component-small" className={className}>
      <Paragraph size="small">The key is with Omar, on the second floor.</Paragraph>
    </Box>
  </Zoomed>
);

const showAlert = (className?: string) => () => (
  <Zoomed>
    <div className={className}>
      <Alert variant="warning" title="No water today" />
    </div>
  </Zoomed>
);

const STORY = [
  'We moved the tomatoes to the sunny side of the house.',
  'Three weeks later, the first ones were red. The basil next to them grew just as fast.',
  'Next year we start in April.',
];

const showStory = (hasBars: boolean) => () => (
  <div className="docs-text-resizing-window">
    {hasBars && <MobileHeader title="Our garden" onBack={nothing} level={3} className="docs-guidance__in-place" />}
    <div className="docs-text-resizing-window__page">
      <Stack gap="spacing-component-medium">
        {STORY.map((text) => (
          <Paragraph key={text} size="large">
            {text}
          </Paragraph>
        ))}
      </Stack>
    </div>
    {hasBars && (
      <BottomNavigation
        aria-label="Garden app"
        activeKey="home"
        className="docs-guidance__in-place"
        items={[
          { key: 'home', label: 'Home', icon: <HomeIcon /> },
          { key: 'search', label: 'Search', icon: <SearchIcon /> },
          { key: 'you', label: 'You', icon: <PersonIcon /> },
        ]}
      />
    )}
  </div>
);

export default [
  {
    isFull: true,
    do: { show: showStory(false), reason: 'The bars scroll away, and the whole window is for reading.' },
    dont: { show: showStory(true), reason: 'Two bars that never move take almost half of the window.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Flexible height': [
    {
      isFull: true,
      do: { show: showNote(), reason: 'The box grows with its text, so nothing is missing.' },
      dont: { show: showNote('docs-text-resizing-low'), reason: 'The box keeps its height. The key is with Omar, but where?' },
      hasBox: true,
    },
  ],
  Truncation: [
    {
      isFull: true,
      do: { show: showLesson(false), reason: 'The name takes a second line, and people can read all of it.' },
      dont: { show: showLesson(true), reason: 'Swimming for whom? The people who need large letters see the least.' },
    },
  ],
  Icons: [
    {
      isFull: true,
      do: { show: showAlert(), reason: 'The sign is as large as its words.' },
      dont: { show: showAlert('docs-text-resizing-small-icon'), reason: 'The words grew, and the sign didn’t. It is easy to miss.' },
      hasBox: true,
    },
  ],
};
