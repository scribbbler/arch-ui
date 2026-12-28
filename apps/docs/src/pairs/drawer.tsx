import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import { field, ModalDrawing, twoButtons, Window } from '../samples/modal';
import '../../../../packages/components/src/Drawer';

/** A drawer that stays where it is drawn. */
const DrawerDrawing = ({
  title,
  children,
  button,
}: {
  title?: string;
  children?: React.ReactNode;
  button?: React.ReactNode;
}) => (
  <div className="superui-drawer superui-drawer--end superui-drawer--open superui-drawer--visible superui-drawer--no-animate superui-drawer--with-parts docs-guidance__in-place">
    {title && (
      <div className="superui-drawer__header">
        <div className="superui-drawer__title">{title}</div>
        <Button className="superui-drawer__close" kind="tertiary" size="small" shape="square" aria-label="Close" startEnhancer={<CloseIcon />} />
      </div>
    )}
    <div className="superui-drawer__body">{children}</div>
    {button && <div className="superui-drawer__footer">{button}</div>}
  </div>
);

/** A page with a drawer at its side. */
const beside = (page: React.ReactNode, drawing: React.ComponentProps<typeof DrawerDrawing>, isDark = false) => (
  <Window isLow isDark={isDark} page={page}>
    <div className="docs-window__side">
      <DrawerDrawing {...drawing} />
    </div>
  </Window>
);

const list = (...names: string[]) => (
  <List>
    {names.map((name) => (
      <ListItem key={name}>
        <ListItemLabel>{name}</ListItemLabel>
      </ListItem>
    ))}
  </List>
);

const invoices = list('Invoice 104', 'Invoice 105', 'Invoice 106', 'Invoice 107');

const details = (
  <Stack gap="spacing-component-small">
    <Paragraph>Reed Books</Paragraph>
    <Paragraph>€120</Paragraph>
    <Paragraph color="color-text-subtle">Due on Friday</Paragraph>
  </Stack>
);

const letters = list('Ada Reed', 'Omar Haddad', 'Mei Tanaka', 'Leo Park');

const letter = { title: 'Omar Haddad', children: 'I have worked in a library for six years, and I like to help people.' };

const boxes = (...names: string[]) => (
  <Stack gap="spacing-component-medium">
    {names.map((name, index) => (
      <Checkbox key={name} checked={index < 2} onChange={nothing}>
        {name}
      </Checkbox>
    ))}
  </Stack>
);

const days = boxes('Monday', 'Tuesday', 'Friday');

const many = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Morning', 'Evening'];

const showEvents = <Button>Show 12 events</Button>;

const clients = (
  <RadioGroup legend="Client" name="drawer-client" value="reed" onChange={nothing}>
    <Radio value="reed">Reed Books</Radio>
    <Radio value="haddad">Haddad Bikes</Radio>
  </RadioGroup>
);

export default [
  {
    isFull: true,
    isStill: true,
    do: { show: () => beside(letters, letter), reason: 'The page stays light, so people press the next name to read the next letter.' },
    dont: { show: () => beside(letters, letter, true), reason: 'The list is dark. People have to close each letter before they can open another.' },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => beside(<Paragraph>Events</Paragraph>, { title: 'Filter events', children: days, button: showEvents }, true),
      reason: 'The title says what this is, and the cross that comes with it leads out.',
    },
    dont: {
      show: () => beside(<Paragraph>Events</Paragraph>, { children: days, button: showEvents }, true),
      reason: 'No title and no cross. People guess what the boxes do and how to leave.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: () => beside(invoices, { title: 'Invoice 104', children: details }), reason: 'The invoice opens beside the list, so people keep their place.' },
    dont: {
      show: () => (
        <Window
          isLow
          page={
            <Stack gap="spacing-component-large">
              <Paragraph>Invoice 104</Paragraph>
              {details}
            </Stack>
          }
        />
      ),
      reason: 'A new page for three lines, and people have to find their way back to the list.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => beside(<Paragraph>Events</Paragraph>, { title: 'Filter events', children: boxes(...many), button: showEvents }, true),
      reason: 'The button stays at the bottom while the filters scroll.',
    },
    dont: {
      show: () =>
        beside(
          <Paragraph>Events</Paragraph>,
          {
            title: 'Filter events',
            children: (
              <Stack gap="spacing-component-medium">
                {boxes(...many)}
                {showEvents}
              </Stack>
            ),
          },
          true,
        ),
      reason: 'The button is below the last filter. People don’t see how to go on.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <ModalDrawing title="New invoice" buttons={twoButtons('Cancel', 'Create invoice')}>
          <Stack gap="spacing-component-medium">
            {field('Amount', '€120')}
            {clients}
          </Stack>
        </ModalDrawing>
      ),
      reason: 'The clients are inside the modal, so there is one thing to close.',
    },
    dont: {
      show: () => (
        <Window isLow isDark>
          <div className="docs-window__middle">
            <ModalDrawing title="New invoice" buttons={twoButtons('Cancel', 'Create invoice')}>
              {field('Amount', '€120')}
            </ModalDrawing>
          </div>
          <div className="docs-window__side">
            <DrawerDrawing title="Choose a client">{list('Reed Books', 'Haddad Bikes')}</DrawerDrawing>
          </div>
        </Window>
      ),
      reason: 'Page, modal, drawer. With three layers, nobody knows what closes first.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Button labels': [
    {
      isFull: true,
      isStill: true,
      do: { show: () => <DrawerDrawing title="Filter events" button={showEvents}>{days}</DrawerDrawing>, reason: 'People know what they get before they press it.' },
      dont: { show: () => <DrawerDrawing title="Filter events" button={<Button>Apply</Button>}>{days}</DrawerDrawing>, reason: '“Apply” doesn’t say what happens, or if anything is left to see.' },
    },
  ],
};
