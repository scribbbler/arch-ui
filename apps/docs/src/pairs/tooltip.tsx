import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { DownloadIcon } from '@superuikit/icons/DownloadIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { FilterListIcon } from '@superuikit/icons/FilterListIcon';
import { KeepIcon } from '@superuikit/icons/KeepIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toast } from '../../../../packages/components/src/Toast';
import type { Pair, PairGroups } from '../components/Pairs';
import { TooltipDrawing } from '../samples/tooltip';
import { TourDrawing } from '../samples/tour';

const button = (name: string) => <Button kind="secondary">{name}</Button>;

const icon = (name: string, picture: React.ReactElement) => <Button kind="secondary" aria-label={name} startEnhancer={picture} />;

const tip = (trigger: React.ReactNode, words: string, closeIcon?: React.ReactElement) => () => (
  <TooltipDrawing trigger={trigger} closeIcon={closeIcon}>
    {words}
  </TooltipDrawing>
);

/** Several tips that are open at once. */
const tips = (...all: [name: string, words: string][]) => (
  <div className="docs-tips">
    {all.map(([name, words]) => (
      <TooltipDrawing key={name} trigger={button(name)} closeIcon={<CloseIcon />}>
        {words}
      </TooltipDrawing>
    ))}
  </div>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: tip(button('Share'), 'Only people in your team can open it'),
        reason: 'It adds who can see the file. The button can’t say that.',
      },
      dont: { show: tip(button('Share'), 'Share'), reason: 'The same word twice. People wait for help and get none.' },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <div className="docs-point">
            {button('Send by courier')}
            <Paragraph size="small">Costs €9</Paragraph>
          </div>
        ),
        reason: 'Everyone sees the price before they press.',
      },
      dont: {
        show: tip(button('Send by courier'), 'Costs €9'),
        reason: 'Many people never see it. Rules and warnings belong on the page too.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: tip(icon('Pin', <KeepIcon />), 'Keeps this note on top'),
        reason: 'A pin can mean many things. The words say what it does here.',
      },
      dont: {
        show: tip(icon('Search', <SearchIcon />), 'This is where you search'),
        reason: 'Most people know this icon. The words are only in the way.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <div className="docs-point">
            {button('Calendar')}
            <TourDrawing title="Your calendar" count="1 of 3" main="Next">
              See your week in one look.
            </TourDrawing>
          </div>
        ),
        reason: 'For first steps, use a tour. It goes one by one, and says how many are left.',
      },
      dont: {
        show: () => tips(['Calendar', 'See your week here'], ['Notes', 'Write things down'], ['Team', 'Find a person']),
        reason: 'All first steps at once. People close them without reading.',
      },
    },
  ],
  Hierarchy: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: tip(icon('Filter', <FilterListIcon />), 'New: show only your own files', <CloseIcon />),
        reason: 'One new thing. The next one can wait until people are back.',
      },
      dont: {
        show: () => tips(['Filter', 'New: your own files'], ['Sort', 'New: by size'], ['Print', 'New: in color']),
        reason: 'Three tips at once. People see boxes, and not the page.',
      },
    },
  ],
  Buttons: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: tip(icon('Search', <SearchIcon />), 'New: search inside your notes', <CloseIcon />),
        reason: 'It opened by itself, so people need a way to close it. Everyone knows the cross.',
      },
      dont: {
        show: tip(icon('Search', <SearchIcon />), 'New: search inside your notes', <CheckIcon />),
        reason: 'A check mark looks like “I agree”. People wonder what they say yes to.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: tip(icon('Download', <DownloadIcon />), 'Save as a text file'),
        reason: 'People opened it by pointing. It goes when they move away.',
      },
      dont: {
        show: tip(icon('Download', <DownloadIcon />), 'Save as a text file', <CloseIcon />),
        reason: 'One more thing to press, for a hint of five words.',
      },
    },
  ],
  Feedback: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large" align="center">
            {icon('Copy link', <ContentCopyIcon />)}
            <Toast variant="success" title="Link copied" onClose={() => {}} />
          </Stack>
        ),
        reason: 'A toast says that it worked, and stays long enough to read.',
      },
      dont: {
        show: tip(icon('Copy link', <ContentCopyIcon />), 'Link copied'),
        reason: 'It is gone when the pointer moves. People don’t know if it worked.',
      },
    },
  ],
};

export const content: PairGroups = {
  Length: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: tip(button('Shared files'), 'Files that other people can see'),
        reason: 'One short sentence. People read it in one look.',
      },
      dont: {
        show: tip(
          button('Shared files'),
          'These are your shared files. Other people can see them, but they can’t change them unless you say so. You can stop sharing a file at any time in its settings.',
        ),
        reason: 'A whole story in a small box. It is gone before people have read it.',
      },
    },
  ],
  'What it does': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: tip(icon('Edit picture', <EditIcon />), 'Change your profile picture'),
        reason: 'It says what happens, however people press the button.',
      },
      dont: {
        show: tip(icon('Edit picture', <EditIcon />), 'Click here to change it'),
        reason: 'Not everyone clicks. Some people tap, and some use a keyboard or their voice.',
      },
    },
  ],
};
