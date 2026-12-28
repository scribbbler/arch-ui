/* The live examples on the page of Badge. */
import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Badge, type BadgePlacement, type BadgeProps } from '../../../../packages/components/src/Badge';
import { Button } from '../../../../packages/components/src/Button';
import { List, ListItem } from '../../../../packages/components/src/List';
import './badge.css';

/** Something with a badge on it. */
export const Anchor = ({ children }: { children: React.ReactNode }) => (
  <span className="docs-badge-anchor">{children}</span>
);

/** An icon button with a badge on its corner. Without words in it, there is no badge. */
export function MailButton({
  children,
  name = 'Messages',
  disabled,
  ...badge
}: BadgeProps & { name?: string; disabled?: boolean }): React.ReactElement {
  return (
    <Anchor>
      <Button kind="secondary" shape="circle" aria-label={name} disabled={disabled}>
        <MailIcon />
      </Button>
      {children !== undefined && (
        <Badge placement="topRight" anchorShape="circle" variant="danger" emphasis="strong" {...badge}>
          {children}
        </Badge>
      )}
    </Anchor>
  );
}

export const BadgeLooks = () => (
  <>
    <Anchor>
      <Avatar name="Ada Reed" />
      <Badge placement="topRight" anchorShape="circle" variant="danger" emphasis="strong" label="3 unread messages">
        3
      </Badge>
    </Anchor>
    <Badge variant="success">Open</Badge>
    <Badge label="12 tasks">12</Badge>
  </>
);

const WORDS = [
  { variant: 'neutral', word: 'Draft' },
  { variant: 'info', word: 'New' },
  { variant: 'success', word: 'Paid' },
  { variant: 'warning', word: 'Due soon' },
  { variant: 'danger', word: 'Overdue' },
] as const;

export const BadgeColors = ({ emphasis }: Pick<BadgeProps, 'emphasis'>) => (
  <>
    {WORDS.map(({ variant, word }) => (
      <Badge key={variant} variant={variant} emphasis={emphasis}>
        {word}
      </Badge>
    ))}
  </>
);

export const ManyMessages = () => (
  <MailButton max={99} label="1,204 unread messages">
    1204
  </MailButton>
);

const PLACES: BadgePlacement[] = ['topLeft', 'top', 'topRight', 'right', 'bottomRight', 'bottom', 'bottomLeft', 'left'];

export const BadgePlaces = () => (
  <>
    {PLACES.map((place, index) => (
      <Anchor key={place}>
        <span className="docs-badge-box" />
        <Badge placement={place} variant="info" emphasis="strong">
          {index + 1}
        </Badge>
      </Anchor>
    ))}
  </>
);

export function BadgeInside(): React.ReactElement {
  return (
    <Anchor>
      <img className="docs-badge-photo" src={useBaseUrl('/img/components/landscape.svg')} alt="" />
      <Badge placement="topLeft" isInside>
        New photo
      </Badge>
    </Anchor>
  );
}

const ORDERS = [
  { name: 'Desk lamp', variant: 'danger', word: 'Overdue' },
  { name: 'Two chairs', variant: 'success', word: 'Paid' },
  { name: 'Bookshelf', variant: 'neutral', word: 'Draft' },
] as const;

/** Bills with one word each. */
export const Bills = () => (
  <List>
    {ORDERS.map(({ name, variant, word }) => (
      <ListItem key={name} endEnhancer={<Badge variant={variant}>{word}</Badge>}>
        {name}
      </ListItem>
    ))}
  </List>
);

/** The badge goes away once people have looked. */
export function OpenMessages(): React.ReactElement {
  const [unread, setUnread] = useState(3);
  return (
    <List>
      <ListItem
        onClick={() => setUnread(0)}
        endEnhancer={
          unread > 0 && (
            <Badge variant="danger" emphasis="strong" label={`${unread} unread messages`}>
              {unread}
            </Badge>
          )
        }
      >
        Messages
      </ListItem>
      <ListItem onClick={() => setUnread(3)}>Files</ListItem>
      <ListItem onClick={() => setUnread(3)}>Calendar</ListItem>
    </List>
  );
}
