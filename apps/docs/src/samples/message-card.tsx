/* The live examples on the page of Message card. */
import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Button } from '../../../../packages/components/src/Button';
import { List, ListItem } from '../../../../packages/components/src/List';
import { MessageCard, type MessageCardProps } from '../../../../packages/components/src/MessageCard';
import { Stack } from '../../../../packages/components/src/Stack';

type PictureName = 'landscape' | 'mountains';

/** A message card with one of our two pictures. */
export function PictureCard({ picture, ...card }: MessageCardProps & { picture: PictureName }): React.ReactElement {
  return <MessageCard image={useBaseUrl(`/img/components/${picture}.svg`)} {...card} />;
}

export const PhotoBook = (props: MessageCardProps) => (
  <PictureCard
    picture="landscape"
    imagePlacement="end"
    heading="Your photo book is ready"
    paragraph="We printed it this morning. Pick it up before Friday."
    buttonLabel="Plan a pickup"
    {...props}
  />
);

export const Article = () => (
  <PictureCard
    picture="mountains"
    imagePlacement="start"
    clickable
    href="#clickable"
    heading="How to photograph mountains"
    paragraph="A short read for the weekend."
  />
);

/** A card that people can put away, and get back here. */
function PutAway({ children }: { children: (close: () => void) => React.ReactElement }): React.ReactElement {
  const [isOpen, setIsOpen] = useState(true);
  return isOpen ? (
    children(() => setIsOpen(false))
  ) : (
    <Button autoFocus kind="secondary" onClick={() => setIsOpen(true)}>
      Show it again
    </Button>
  );
}

export const InviteAFriend = () => (
  <PutAway>
    {(close) => (
      <PictureCard
        picture="landscape"
        imagePlacement="end"
        heading="Invite a friend"
        paragraph="Your friend gets the first month for free."
        buttonLabel="Send an invite"
        onClose={close}
      />
    )}
  </PutAway>
);

export const AutumnSale = () => (
  <PutAway>
    {(close) => (
      <MessageCard
        colors={{ background: '#7a2e1d', text: '#fff4ec' }}
        heading="Autumn sale"
        paragraph="All desk lamps at half the price until Sunday."
        buttonLabel="See the lamps"
        onClose={close}
      />
    )}
  </PutAway>
);

/** The news sits between other things on the page. */
export function AlbumsWithNews(): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      <PhotoBook />
      <List>
        {['Family', 'Garden', 'Office party'].map((name) => (
          <ListItem key={name}>{name}</ListItem>
        ))}
      </List>
    </Stack>
  );
}
