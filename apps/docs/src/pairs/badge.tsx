import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { ShoppingCartIcon } from '@superuikit/icons/ShoppingCartIcon';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Badge, type BadgeProps } from '../../../../packages/components/src/Badge';
import { Inline } from '../../../../packages/components/src/Inline';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Anchor, MailButton } from '../samples/badge';

const Entry = ({ name, children }: { name: string; children?: React.ReactNode }) => (
  <Inline gap="spacing-component-small">
    {name} {children}
  </Inline>
);

const Menu = ({ children }: { children: React.ReactNode }) => <Stack gap="spacing-component-small">{children}</Stack>;

const Count = ({ variant = 'danger', children }: Pick<BadgeProps, 'variant' | 'children'>) => (
  <Badge variant={variant} emphasis="strong" label={`${children} new`}>
    {children}
  </Badge>
);

/** Two moments beside each other, each with its name. */
const Moments = ({ items }: { items: { when: string; what: React.ReactNode }[] }) => (
  <Inline gap="spacing-component-xlarge">
    {items.map(({ when, what }) => (
      <Stack key={when} gap="spacing-component-small">
        {what}
        <span>{when}</span>
      </Stack>
    ))}
  </Inline>
);

const VerifiedAvatar = ({ children, label }: { children: React.ReactNode; label: string }) => (
  <Anchor>
    <Avatar name="Ada Reed" size="large" />
    <Badge placement="bottomRight" anchorShape="circle" variant="success" emphasis="strong" label={label}>
      {children}
    </Badge>
  </Anchor>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      do: {
        show: () => (
          <Menu>
            <Entry name="Messages">
              <Badge variant="info">New</Badge>
            </Entry>
            <Entry name="Tasks" />
            <Entry name="Files" />
          </Menu>
        ),
        reason: 'One badge shows where to look.',
      },
      dont: {
        show: () => (
          <Menu>
            {['Messages', 'Tasks', 'Files'].map((name) => (
              <Entry key={name} name={name}>
                <Badge variant="info">New</Badge>
              </Entry>
            ))}
          </Menu>
        ),
        reason: 'If everything is new, nothing stands out.',
      },
    },
    {
      do: {
        show: () => (
          <Menu>
            <Entry name="Tasks">
              <Count>4</Count>
            </Entry>
            <Entry name="Calendar" />
          </Menu>
        ),
        reason: 'The number says how much there is to do. Keep the dot for "something is new".',
      },
      dont: {
        show: () => (
          <Menu>
            <Entry name="Tasks">
              <Badge dot variant="danger" emphasis="strong" aria-label="New tasks" />
            </Entry>
            <Entry name="Calendar" />
          </Menu>
        ),
        reason: 'A dot doesn’t say if it is one task or twenty.',
      },
    },
    {
      do: {
        show: () => <MailButton label="3 unread messages">3</MailButton>,
        reason: 'The badge sits on something people know, so they see what it counts.',
      },
      dont: { show: () => <Count>3</Count>, reason: 'A number on its own. Three of what?' },
    },
  ],
  Icons: [
    {
      do: {
        show: () => (
          <VerifiedAvatar label="Paid">
            <CheckIcon size={16} />
          </VerifiedAvatar>
        ),
        reason: 'One simple shape is clear, even this small.',
      },
      dont: {
        show: () => (
          <VerifiedAvatar label="Bought something">
            <ShoppingCartIcon size={16} />
          </VerifiedAvatar>
        ),
        reason: 'An icon with many thin lines turns into a spot.',
      },
    },
  ],
  Color: [
    {
      do: {
        show: () => (
          <Menu>
            <Entry name="Bills">
              <Badge variant="danger">Overdue</Badge>
            </Entry>
            <Entry name="Files">
              <Badge>12</Badge>
            </Entry>
            <Entry name="Photos">
              <Badge>40</Badge>
            </Entry>
          </Menu>
        ),
        reason: 'Red says that something needs people. The rest stays gray.',
      },
      dont: {
        show: () => (
          <Menu>
            <Entry name="Bills">
              <Badge variant="success">Overdue</Badge>
            </Entry>
            <Entry name="Files">
              <Badge variant="warning">12</Badge>
            </Entry>
            <Entry name="Photos">
              <Badge variant="info">40</Badge>
            </Entry>
          </Menu>
        ),
        reason: 'The colors are only there to look nice, and green for "overdue" is wrong.',
      },
    },
  ],
  Feedback: [
    {
      do: { show: () => <MailButton />, reason: 'Nothing new, so there is no badge.' },
      dont: {
        show: () => <MailButton label="0 unread messages">0</MailButton>,
        reason: 'A zero asks people to look, and there is nothing to see.',
      },
    },
    {
      do: {
        show: () => (
          <Moments
            items={[
              { when: 'First day', what: <Entry name="Calendar"><Badge variant="info">New</Badge></Entry> },
              { when: 'After a look', what: <Entry name="Calendar" /> },
            ]}
          />
        ),
        reason: 'People have opened the calendar, so the badge is gone.',
      },
      dont: {
        show: () => (
          <Moments
            items={[
              { when: 'First day', what: <Entry name="Calendar"><Badge variant="info">New</Badge></Entry> },
              { when: 'Three months later', what: <Entry name="Calendar"><Badge variant="info">New</Badge></Entry> },
            ]}
          />
        ),
        reason: 'It never goes away, so people stop looking. Decide when it ends before you add it.',
      },
    },
    {
      do: {
        show: () => (
          <Moments
            items={[
              { when: 'Loading', what: <MailButton /> },
              { when: 'Ready', what: <MailButton label="12 unread messages">12</MailButton> },
            ]}
          />
        ),
        reason: 'The badge comes when the number is known.',
      },
      dont: {
        show: () => (
          <Moments
            items={[
              { when: 'Loading', what: <MailButton label="0 unread messages">0</MailButton> },
              { when: 'Ready', what: <MailButton label="12 unread messages">12</MailButton> },
            ]}
          />
        ),
        reason: 'A zero that jumps to 12 looks like a mistake.',
      },
    },
    {
      do: { show: () => <MailButton disabled />, reason: 'It doesn’t work right now, and nothing calls people to it.' },
      dont: {
        show: () => (
          <MailButton disabled label="3 unread messages">
            3
          </MailButton>
        ),
        reason: 'The badge calls, but the button does nothing.',
      },
    },
  ],
};

export const content: PairGroups = {
  Numbers: [
    {
      do: {
        show: () => (
          <MailButton max={99} label="1,204 unread messages">
            1204
          </MailButton>
        ),
        reason: '"99+" fits, and says enough.',
      },
      dont: {
        show: () => <MailButton label="1,204 unread messages">1,204</MailButton>,
        reason: 'It is almost as wide as the button, and nobody needs the exact number.',
      },
    },
  ],
};
