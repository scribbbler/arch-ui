import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Radio } from '../../../../packages/components/src/Radio';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import { LoseChanges, Window } from '../samples/modal';
import '../../../../packages/components/src/Sheet';

/** A sheet that stays where it is drawn. */
const SheetDrawing = ({
  title,
  children,
  button,
  hasCross = true,
}: {
  title?: string;
  children?: React.ReactNode;
  button?: React.ReactNode;
  hasCross?: boolean;
}) => (
  <div className="superui-sheet superui-sheet--draggable docs-guidance__in-place">
    <div className="superui-sheet__top">
      <div className="superui-sheet__handle" />
      {(title || hasCross) && (
        <div className="superui-sheet__header">
          <div className="superui-sheet__title">{title}</div>
          {hasCross && (
            <Button
              className="superui-sheet__close"
              kind="tertiary"
              size="small"
              shape="square"
              aria-label="Close"
              startEnhancer={<CloseIcon className="superui-sheet__close-icon" />}
            />
          )}
        </div>
      )}
    </div>
    {children && <div className="superui-sheet__body">{children}</div>}
    {button && <div className="superui-sheet__footer">{button}</div>}
  </div>
);

const show = (drawing: React.ComponentProps<typeof SheetDrawing>) => () => <SheetDrawing {...drawing} />;

const choices = (name: string, ...all: string[]) => (
  <Stack gap="spacing-component-medium">
    {all.map((choice, index) => (
      <Radio key={choice} name={name} value={choice} checked={index === 0} onChange={nothing}>
        {choice}
      </Radio>
    ))}
  </Stack>
);

const places = (
  <SheetDrawing title="Playgrounds near you">
    <List>
      <ListItem>
        <ListItemLabel description="4 minutes on foot">Oak Street</ListItemLabel>
      </ListItem>
    </List>
  </SheetDrawing>
);

const address = (
  <SheetDrawing title="New address" button={<Button>Save address</Button>}>
    <FormControl>
      <FormLabel>Street and number</FormLabel>
      <Input defaultValue="12 Lake Road" />
    </FormControl>
  </SheetDrawing>
);

export default [
  {
    isFull: true,
    isStill: true,
    do: { show: show({ title: 'Sort files', children: choices('sheet-titled', 'Newest', 'Name', 'Size') }), reason: '“Sort files” says what the choices do. A screen reader starts with it.' },
    dont: { show: show({ children: choices('sheet-untitled', 'Newest', 'Name', 'Size') }), reason: 'Three choices without a title. Newest what?' },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: show({ title: 'Opening hours', children: 'Every day from nine to six.' }), reason: 'Everyone can press the cross. That’s why our sheet always has one.' },
    dont: {
      show: show({ title: 'Opening hours', children: 'Every day from nine to six. Swipe down to close.', hasCross: false }),
      reason: 'Not everyone can swipe, or knows that they can. They are stuck here.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Window isLow>
          <PictureMap />
          <div className="docs-window__bottom">{places}</div>
        </Window>
      ),
      reason: 'The map and the list belong together, so people can use both.',
    },
    dont: {
      show: () => (
        <Window isLow isDark page={<PictureMap />}>
          <div className="docs-window__bottom">{places}</div>
        </Window>
      ),
      reason: 'The map is dark. People have to close the list to move it.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <div className="docs-guidance__over">
          {address}
          <LoseChanges />
        </div>
      ),
      reason: 'With swiping off, only the cross or a press outside closes it. Both ask first.',
    },
    dont: {
      show: () => (
        <Window isLow page={<Paragraph>Your order is almost ready. Where do we bring it?</Paragraph>}>
          <div className="docs-window__bottom">
            <SheetDrawing title="New address" />
          </div>
        </Window>
      ),
      reason: 'One slip of the thumb pushes the sheet away, and the address with it.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Welcome and thank you': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({ title: 'Welcome, Mia', children: 'Your first list is ready for you.', button: <Button>Open list</Button> }),
        reason: 'A title, one line and one button. People can start.',
      },
      dont: {
        show: show({
          title: 'Welcome, Mia',
          children:
            'We are so glad that you are here. Our team has worked on this app for three years. It helps people all over the world with their lists. You can make lists, share them and print them. Please take a moment to look around.',
          button: <Button>Continue</Button>,
        }),
        reason: 'People came to do something. Few of them read this far.',
      },
    },
  ],
  'Progress messages': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({ title: 'Sending your photos', children: <ProgressBar value={40} aria-label="Photos sent" /> }),
        reason: 'It says what is going on. Afterwards, write “Photos sent”.',
      },
      dont: {
        show: show({ title: 'Status update', children: <ProgressBar value={40} aria-label="Status" /> }),
        reason: 'People can’t tell what they are waiting for.',
      },
    },
  ],
  'Help text': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <SheetDrawing title="Which day?" button={<Button>Choose day</Button>}>
            <Stack gap="spacing-component-medium">
              <Paragraph>Choose a day, and we bring your order then.</Paragraph>
              {choices('sheet-day', 'Tuesday', 'Friday')}
            </Stack>
          </SheetDrawing>
        ),
        reason: 'It says what to do, and what happens then.',
      },
      dont: {
        show: () => (
          <SheetDrawing title="Which day?" button={<Button>Choose day</Button>}>
            <Stack gap="spacing-component-medium">
              <Paragraph>Delivery preferences may be configured below.</Paragraph>
              {choices('sheet-day-vague', 'Tuesday', 'Friday')}
            </Stack>
          </SheetDrawing>
        ),
        reason: 'It talks about the app, and people still don’t know what to do.',
      },
    },
  ],
};
