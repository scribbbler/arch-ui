import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { BookmarkIcon } from '@superuikit/icons/BookmarkIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { FilterAltOffIcon } from '@superuikit/icons/FilterAltOffIcon';
import { LanguageIcon } from '@superuikit/icons/LanguageIcon';
import { LocalFireDepartmentIcon } from '@superuikit/icons/LocalFireDepartmentIcon';
import { LogoutIcon } from '@superuikit/icons/LogoutIcon';
import { PrintIcon } from '@superuikit/icons/PrintIcon';
import { SaveIcon } from '@superuikit/icons/SaveIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { TextFieldsIcon } from '@superuikit/icons/TextFieldsIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/icons.css';

/* ─── One icon, one meaning ──────────────────────────────────────────────────── */

const place = (name: string, button: string, icon: React.ReactElement) => (
  <Box border="color-border-default" radius="radius-component-medium" padding="spacing-component-medium">
    <Stack gap="spacing-component-small" align="start">
      <Label>{name}</Label>
      <Button size="small" kind="secondary" startEnhancer={icon}>
        {button}
      </Button>
    </Stack>
  </Box>
);

const showPlaces = (clear: React.ReactElement) => () => (
  <Stack gap="spacing-component-medium">
    {place('Report.pdf', 'Delete file', <DeleteIcon size={16} />)}
    {place('Search', 'Clear filters', clear)}
  </Stack>
);

/* ─── Filled for what is chosen ──────────────────────────────────────────────── */

const WALKS = ['Lake path', 'Old mill', 'Forest loop'];

function Walks(): React.ReactElement {
  const [saved, setSaved] = useState([WALKS[1]]);
  return (
    <List>
      {WALKS.map((walk) => {
        const isSaved = saved.includes(walk);
        const toggle = () => setSaved(isSaved ? saved.filter((name) => name !== walk) : [...saved, walk]);
        return (
          <ListItem
            key={walk}
            endEnhancer={
              <Button size="small" kind="tertiary" shape="square" aria-label={`Save ${walk}`} aria-pressed={isSaved} onClick={toggle}>
                <BookmarkIcon filled={isSaved} />
              </Button>
            }
          >
            {walk}
          </ListItem>
        );
      })}
    </List>
  );
}

function AllFilled(): React.ReactElement {
  return (
    <List>
      {WALKS.map((walk) => (
        <ListItem
          key={walk}
          endEnhancer={
            <Button size="small" kind="tertiary" shape="square" aria-label={`Save ${walk}`}>
              <BookmarkIcon filled />
            </Button>
          }
        >
          {walk}
        </ListItem>
      ))}
    </List>
  );
}

/* ─── One look ───────────────────────────────────────────────────────────────── */

const showActions = (print: React.ReactElement, share: React.ReactElement, save: React.ReactElement) => () => (
  <List>
    <ListItem artwork={print}>Print</ListItem>
    <ListItem artwork={share}>Share</ListItem>
    <ListItem artwork={save}>Save</ListItem>
  </List>
);

const thinPrinter = (
  <svg className="docs-icons-mixed docs-icons-mixed--thin" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 9V2.5h12V9M6 18H2.5V9h19v9H18M6 14h12v7.5H6z" />
  </svg>
);
const thickArrow = (
  <svg className="docs-icons-mixed docs-icons-mixed--thick" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 20v-5q0-4 4-4h13M14 4l7 7-7 7" />
  </svg>
);
const colorfulDisk = (
  <svg className="docs-icons-mixed docs-icons-mixed--colors" viewBox="0 0 24 24" aria-hidden="true">
    <path className="docs-icons-mixed__blue" d="M2 2h16l4 4v16H2z" />
    <path className="docs-icons-mixed__yellow" d="M6 2h11v7H6z" />
    <path className="docs-icons-mixed__red" d="M6 13h12v9H6z" />
  </svg>
);

/* ─── Only where it helps ────────────────────────────────────────────────────── */

const SETTINGS: [string, React.ReactElement][] = [
  ['Language', <LanguageIcon key="icon" />],
  ['Time zone', <ScheduleIcon key="icon" />],
  ['Text size', <TextFieldsIcon key="icon" />],
  ['Sign out', <LogoutIcon key="icon" />],
];

const showSettings = (hasIcons: boolean) => () => (
  <List>
    {SETTINGS.map(([name, icon]) => (
      <ListItem key={name} artwork={hasIcons ? icon : undefined}>
        {name}
      </ListItem>
    ))}
  </List>
);

/* ─── On a photo ─────────────────────────────────────────────────────────────── */

function Lake({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div className="docs-icons-photo">
      <img src={useBaseUrl('/img/components/landscape.svg')} alt="" />
      {children}
    </div>
  );
}

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Meaning: [
    {
      isFull: true,
      do: { show: showPlaces(<FilterAltOffIcon size={16} />), reason: 'The bin only deletes. To clear filters, there is another icon.' },
      dont: { show: showPlaces(<DeleteIcon size={16} />), reason: 'Here the bin deletes a file, there it only clears a search. People hesitate both times.' },
    },
    {
      do: {
        show: () => (
          <Button kind="secondary" startEnhancer={<LocalFireDepartmentIcon size={20} />}>
            Popular items
          </Button>
        ),
        reason: 'Everyone knows what this does.',
      },
      dont: {
        show: () => (
          <Button kind="secondary" shape="square" aria-label="Popular items">
            <LocalFireDepartmentIcon size={20} />
          </Button>
        ),
        reason: 'Is it hot, popular or dangerous? People have to guess.',
      },
    },
  ],
  Style: [
    {
      isFull: true,
      do: { show: () => <Walks />, reason: 'One icon is filled, so people see which walk they saved.' },
      dont: { show: () => <AllFilled />, reason: 'All are filled. Did they save all three, or none?' },
    },
    {
      isFull: true,
      do: {
        show: showActions(<PrintIcon />, <ShareIcon />, <SaveIcon />),
        reason: 'Three icons from our set. They have the same lines and the same size.',
      },
      dont: {
        show: showActions(thinPrinter, thickArrow, colorfulDisk),
        reason: 'One is thin, one is thick, one is in colors. They look like parts of three products.',
      },
    },
  ],
  Placement: [
    {
      isFull: true,
      do: { show: showSettings(false), reason: 'Four short lines are easy to read without any help.' },
      dont: { show: showSettings(true), reason: 'With an icon in front of every line, nobody looks at them anymore.' },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Lake>
            <Button kind="tertiary" shape="circle" hasBackground aria-label="Add to favorites">
              <FavoriteIcon />
            </Button>
          </Lake>
        ),
        reason: 'The heart has a background of its own, so it shows on every photo.',
      },
      dont: {
        show: () => (
          <Lake>
            <FavoriteIcon />
          </Lake>
        ),
        reason: 'A thin black heart is lost in the dark water.',
      },
    },
  ],
};
