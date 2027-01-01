import React from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Badge } from '../../../../packages/components/src/Badge';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Inline } from '../../../../packages/components/src/Inline';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Anchor } from '../samples/badge';

const TEAM = ['Ada Reed', 'Eli Romero', 'Chen Wei', 'Mei Tanaka'];

const Row = ({ children }: { children: React.ReactNode }) => (
  <Inline gap="spacing-component-medium">{children}</Inline>
);

const Online = () => (
  <Badge dot size="small" placement="bottomRight" anchorShape="circle" variant="success" emphasis="strong" aria-label="Online" />
);

const News = ({ placement = 'topRight' }: { placement?: 'topRight' | 'bottomRight' }) => (
  <Badge placement={placement} anchorShape="circle" variant="danger" emphasis="strong" label="2 new messages">
    2
  </Badge>
);

const Comment = ({ name, hasName }: { name: string; hasName: boolean }) => (
  <Inline gap="spacing-component-small">
    <Avatar name={name} size="small" aria-hidden={hasName || undefined} />
    {hasName ? name : 'Looks good to me.'}
  </Inline>
);

const Review = ({ name }: { name: string }) => (
  <List>
    <ListItem artwork={<Avatar name={name} size="small" isColored aria-hidden="true" />}>
      <ListItemLabel description="They fixed my bike in an hour.">{name}</ListItemLabel>
    </ListItem>
  </List>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      do: {
        show: () => (
          <Stack gap="spacing-component-medium">
            <Comment name="Mei Tanaka" hasName />
            <Comment name="Max Turner" hasName />
          </Stack>
        ),
        reason: 'With the name beside it, two people with the same initials are easy to tell apart.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-medium">
            <Comment name="Mei Tanaka" hasName={false} />
            <Comment name="Max Turner" hasName={false} />
          </Stack>
        ),
        reason: 'Is this Mei or Max? Nobody can tell.',
      },
    },
    {
      do: {
        show: () => (
          <Row>
            <Avatar name="Ada Reed" />
            <Avatar name="Omar Haddad" />
            <Avatar name="Finance team" shape="square" />
          </Row>
        ),
        reason: 'Circles are people, and squares are teams, shops or places.',
      },
      dont: {
        show: () => (
          <Row>
            <Avatar name="Ada Reed" size="small" />
            <Avatar name="Omar Haddad" shape="square" size="large" />
            <Avatar name="Finance team" />
          </Row>
        ),
        reason: 'With mixed shapes and sizes, people look like different kinds of people.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <List>
            {TEAM.slice(0, 3).map((name, index) => (
              <ListItem
                key={name}
                artwork={<Avatar name={name} size="small" isColored aria-hidden="true" />}
                control={<Checkbox defaultChecked={index !== 1} />}
              >
                {name}
              </ListItem>
            ))}
          </List>
        ),
        reason: 'To choose people, use a list. The check mark says who is coming.',
      },
      dont: {
        show: () => (
          <Row>
            {TEAM.slice(0, 3).map((name, index) => (
              <Avatar key={name} name={name} isColored className={index === 1 ? undefined : 'docs-avatar-ring'} />
            ))}
          </Row>
        ),
        reason: 'A thin ring around a picture is easy to miss.',
      },
      hasBox: true,
    },
  ],
  Placement: [
    {
      do: {
        show: () => (
          <Anchor>
            <Avatar name="Omar Haddad" size="large" />
            <Online />
          </Anchor>
        ),
        reason: 'One dot says that Omar is online. Two badges are the most.',
      },
      dont: {
        show: () => (
          <Anchor>
            <Avatar name="Omar Haddad" size="large" />
            <Badge placement="topLeft" anchorShape="circle" variant="info" emphasis="strong">
              New
            </Badge>
            <News />
            <Online />
          </Anchor>
        ),
        reason: 'Three badges cover him, and none stands out.',
      },
    },
    {
      do: {
        show: () => (
          <Anchor>
            <Avatar name="Omar Haddad" size="large" />
            <News />
            <Online />
          </Anchor>
        ),
        reason: 'News sits at the top, and a status at the bottom.',
      },
      dont: {
        show: () => (
          <Anchor>
            <Avatar name="Omar Haddad" size="large" />
            <Online />
            <News placement="bottomRight" />
          </Anchor>
        ),
        reason: 'In the same corner, one badge hides the other.',
      },
    },
  ],
  Icons: [
    {
      do: {
        show: () => (
          <Row>
            {TEAM.slice(0, 3).map((name) => (
              <Avatar key={name} name={name} />
            ))}
          </Row>
        ),
        reason: 'Without a picture, initials still say who it is.',
      },
      dont: {
        show: () => (
          <Row>
            {TEAM.slice(0, 3).map((name) => (
              <Avatar key={name} />
            ))}
          </Row>
        ),
        reason: 'Three drawn people all look the same, and like nobody on the team.',
      },
    },
  ],
  Color: [
    {
      do: {
        show: () => (
          <Row>
            {TEAM.map((name) => (
              <Avatar key={name} name={name} isColored />
            ))}
          </Row>
        ),
        reason: 'With a color each, people find someone again in a long list.',
      },
      dont: {
        show: () => (
          <Row>
            {TEAM.map((name) => (
              <Avatar key={name} name={name} />
            ))}
          </Row>
        ),
        reason: 'Four circles in one color look like the same person.',
      },
    },
  ],
};

export const content: PairGroups = {
  'Names that strangers see': [
    {
      isFull: true,
      do: { show: () => <Review name="Mei" />, reason: 'In a public review, the first name is enough.' },
      dont: { show: () => <Review name="Mei Tanaka" />, reason: 'The full name tells strangers more than they need to know.' },
    },
  ],
};
