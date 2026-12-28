import React from 'react';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Menu, type MenuItem } from '../../../../packages/components/src/Menu';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Select } from '../../../../packages/components/src/Select';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/menu.css';

const line: MenuItem = { label: '', divider: true };

const items = (...labels: string[]): MenuItem[] => labels.map((label) => ({ label }));

const group = (label: string, ...labels: string[]): MenuItem => ({ type: 'group', label, items: items(...labels) });

const menu = (name: string, all: MenuItem[]) => <Menu aria-label={name} items={all} />;

const more = (name: string) => <Button kind="secondary" shape="circle" aria-label={name} startEnhancer={<MoreHorizIcon />} />;

const message = (
  <Stack>
    <Paragraph>Mei Tanaka</Paragraph>
    <Paragraph color="color-text-subtle">Can you send me the invoice?</Paragraph>
  </Stack>
);

const countries = ['Denmark', 'Portugal', 'Spain'];

/** Menus that opened one from the other. */
const steps = (...labels: string[][]) => (
  <div className="docs-menu-steps">
    {labels.map((each, index) => (
      <Menu
        key={each[0]}
        aria-label={index ? labels[index - 1].at(-1) : 'Document'}
        items={each.map((label, place) => ({ label, items: index < labels.length - 1 && place === each.length - 1 ? [] : undefined }))}
      />
    ))}
  </div>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isStill: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-medium">
            {message}
            <Inline gap="spacing-component-small">
              <Button>Reply</Button>
              {more('More for this message')}
            </Inline>
          </Stack>
        ),
        reason: '“Reply” is one press away. The rest is in the menu.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-medium">
            {message}
            <div className="docs-menu-open">
              {more('More for this message, all in here')}
              {menu('Message', items('Reply', 'Forward', 'Print'))}
            </div>
          </Stack>
        ),
        reason: 'People open the menu each time, for the same first item.',
      },
      hasBox: true,
    },
    {
      isStill: true,
      do: {
        show: () => (
          <FormControl>
            <FormLabel>Country</FormLabel>
            <Select defaultValue="Portugal">
              {countries.map((country) => (
                <option key={country}>{country}</option>
              ))}
            </Select>
          </FormControl>
        ),
        reason: 'A select keeps the answer in sight after people choose.',
      },
      dont: {
        show: () => (
          <div className="docs-menu-open">
            <Button kind="secondary">Country</Button>
            {menu('Country', items(...countries))}
          </div>
        ),
        reason: 'The menu closes, and the button still says “Country”. Nobody sees the answer.',
      },
      hasBox: true,
    },
  ],
  Hierarchy: [
    {
      do: {
        show: () => menu('File, in groups', [...items('Rename', 'Copy'), line, { label: 'Delete file', danger: true }]),
        reason: 'It is last, red and after a line, so nobody presses it by accident.',
      },
      dont: {
        show: () => menu('File, mixed', items('Rename', 'Delete file', 'Copy')),
        reason: 'Between two harmless items, one slip deletes the file.',
      },
    },
    {
      do: {
        show: () =>
          menu('Photo, in groups', [
            group('Share', 'Send by email', 'Copy link'),
            line,
            group('Edit', 'Turn', 'Cut', 'Make brighter'),
          ]),
        reason: 'Headings and a line show what belongs together. People go right to their part.',
      },
      dont: {
        show: () => menu('Photo, mixed', items('Turn', 'Send by email', 'Make brighter', 'Cut', 'Copy link')),
        reason: 'It looks like one long list. People read every item to find one.',
      },
    },
    {
      isStill: true,
      do: {
        show: () => steps(['Rename', 'Move to'], ['Design', 'Research', 'Sales']),
        reason: 'One short list opens, and people are done.',
      },
      dont: {
        show: () => steps(['Rename', 'Move to'], ['Teams'], ['Design'], ['This year', 'Last year']),
        reason: 'One slip with the mouse closes them all, and people start again.',
      },
    },
  ],
  Icons: [
    {
      do: {
        show: () =>
          menu('Folder, all with icons', [
            { label: 'Rename', icon: <EditIcon /> },
            { label: 'Copy', icon: <ContentCopyIcon /> },
            { label: 'Share', icon: <ShareIcon /> },
          ]),
        reason: 'All names start on one line, so they are quick to read.',
      },
      dont: {
        show: () => menu('Folder, one with an icon', [{ label: 'Rename' }, { label: 'Copy', icon: <ContentCopyIcon /> }, { label: 'Share' }]),
        reason: 'One name jumps to the side, and looks more important than it is.',
      },
    },
  ],
  Feedback: [
    {
      do: {
        show: () =>
          menu('Video, with a reason', [{ label: 'Rename' }, { label: 'Download', disabled: true, description: 'When the upload is done' }]),
        reason: 'The second line says when people can use it.',
      },
      dont: {
        show: () => menu('Video, without a reason', [{ label: 'Rename' }, { label: 'Download', disabled: true }]),
        reason: 'It is gray, and people don’t know if it will ever work.',
      },
    },
  ],
};

export const content: PairGroups = {
  Verbs: [
    {
      do: {
        show: () => menu('Folder, with verbs', items('Rename folder', 'Share folder', 'Change color')),
        reason: 'Each item says what happens when people press it.',
      },
      dont: {
        show: () => menu('Folder, without verbs', items('Name', 'People', 'Color')),
        reason: 'Is that the name, or a way to change it? People have to try.',
      },
    },
  ],
};
