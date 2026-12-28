import React from 'react';
import { GridViewIcon } from '@superuikit/icons/GridViewIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Radio } from '../../../../packages/components/src/Radio';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import { field, Window } from '../samples/modal';
import { Panel, PersonCard, PopoverDrawing } from '../samples/popover';

const trigger = (name: string, icon?: React.ReactNode) => (
  <Button kind="secondary" startEnhancer={icon}>
    {name}
  </Button>
);

/** A panel with a few words under its button. */
const words = (button: React.ReactNode, ...parts: React.ReactNode[]) => (
  <PopoverDrawing trigger={button}>
    <div className="superui-popover__padding">
      <Stack gap="spacing-component-small">
        {parts.map((part, index) => (
          <React.Fragment key={index}>{part}</React.Fragment>
        ))}
      </Stack>
    </div>
  </PopoverDrawing>
);

const choices = (name: string, ...all: string[]) => (
  <Stack gap="spacing-component-medium">
    {all.map((choice, index) => (
      <Radio key={choice} name={name} value={choice} checked={index === 0} onChange={nothing}>
        {choice}
      </Radio>
    ))}
  </Stack>
);

const files = (
  <Grid columns={3} gap="spacing-component-small">
    {[1, 2, 3, 4, 5, 6].map((each) => (
      <Box key={each} background="color-background-muted" radius="radius-component-medium" minHeight="size-slot-xsmall" />
    ))}
  </Grid>
);

const inWindow = (button: string, inside: React.ReactNode) => (
  <Window isLow>
    <div className="docs-window__page">
      <PopoverDrawing trigger={trigger(button)}>
        <Panel>{inside}</Panel>
      </PopoverDrawing>
    </div>
  </Window>
);

const textSize = (isDark: boolean) => (
  <Window
    isLow
    isDark={isDark}
    page={
      <Stack gap="spacing-component-small">
        <Label size="large">Five quiet lakes</Label>
        <Paragraph size="large">The water is still in the morning, and the path is easy to walk.</Paragraph>
      </Stack>
    }
  >
    <div className="docs-window__bottom docs-window__page">
      <PopoverDrawing>
        <Panel>{choices(`popover-size-${isDark}`, 'Large text', 'Normal text')}</Panel>
      </PopoverDrawing>
    </div>
  </Window>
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
        show: () => words(trigger('Share'), <Label>Who can see this?</Label>, <Paragraph>Only people in your team.</Paragraph>),
        reason: 'The panel hangs on “Share”, and is about sharing.',
      },
      dont: {
        show: () => words(trigger('Share'), <Label>Now with a dark theme</Label>, <Paragraph>Find it in your settings.</Paragraph>),
        reason: 'News about something else. People wonder what it has to do with sharing.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => inWindow('Remind me', choices('popover-remind-pair', 'In one hour', 'Tomorrow')),
        reason: 'Two choices fit in a small panel, and people see both at once.',
      },
      dont: {
        show: () =>
          inWindow(
            'Add address',
            <>
              {field('Name')}
              {field('Street and number')}
              {field('Postal code')}
              {field('City')}
            </>,
          ),
        reason: 'A whole form doesn’t fit here. Use a drawer or a modal.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <PopoverDrawing trigger={trigger('Mei Tanaka')}>
            <PersonCard />
          </PopoverDrawing>
        ),
        reason: 'Nice to know, and gone when the pointer leaves. It needs no cross.',
      },
      dont: {
        show: () => words(trigger('Invoice 104'), <Label>Pay before Friday</Label>, <Paragraph>After that, it costs €10 more.</Paragraph>),
        reason: 'Everyone needs this. People who never point at the name don’t see it.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => words(trigger('Grid', <GridViewIcon />), files, <Paragraph>See more files at once.</Paragraph>),
        reason: 'The picture shows what the page looks like afterwards.',
      },
      dont: {
        show: () => words(trigger('Grid', <GridViewIcon />), <GridViewIcon className="docs-big-icon" />, <Paragraph>See more files at once.</Paragraph>),
        reason: 'The same icon again, only larger. It teaches nobody anything.',
      },
    },
  ],
  Buttons: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <PopoverDrawing trigger={trigger('Color')}>
            <Panel>
              <Label>Choose a color</Label>
              {choices('popover-color', 'Blue', 'Green')}
            </Panel>
          </PopoverDrawing>
        ),
        reason: 'A name says what this is, and “Done” shows everyone how to leave.',
      },
      dont: {
        show: () => words(trigger('Color'), choices('popover-color-bare', 'Blue', 'Green')),
        reason: 'Nothing to press when they are ready. Not everyone knows to press outside.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => words(trigger('Share'), <Label>Shared with 4 people</Label>, <Link href="#people">See all</Link>),
        reason: 'The title names the panel, and the link below says where it goes.',
      },
      dont: {
        show: () => words(trigger('Share'), <Link href="#people">Shared with 4 people</Link>, <Paragraph>Ada, Omar, Leo and Mei.</Paragraph>),
        reason: 'The title is a link. It gets pressed by accident, and people leave the page.',
      },
    },
  ],
  Placement: [
    {
      isFull: true,
      isStill: true,
      do: { show: () => textSize(false), reason: 'People change the text, and see it at once. Leave the page free.' },
      dont: { show: () => textSize(true), reason: 'The page is dark while they choose, so they have to guess.' },
    },
  ],
};
