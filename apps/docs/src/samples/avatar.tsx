/* The live examples on the page of Avatar. */
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import './avatar.css';

/** With a picture, with initials, and with neither. */
export function AvatarLooks(): React.ReactElement {
  return (
    <>
      <Avatar name="Ada Reed" src={useBaseUrl('/img/components/landscape.svg')} />
      <Avatar name="Omar Haddad" />
      <Avatar />
    </>
  );
}

const PEOPLE = ['Ada Reed', 'Omar Haddad', 'Chen Wei', 'Dina Osei', 'Eli Romero', 'Fay Novak', 'Hana Berg'];

export const ColoredAvatars = () => (
  <>
    {PEOPLE.map((name) => (
      <Avatar key={name} name={name} isColored />
    ))}
  </>
);

const COMMENTS = [
  { name: 'Mei Tanaka', text: 'The second paragraph is much clearer now.' },
  { name: 'Eli Romero', text: 'Can we add the opening hours?' },
  { name: 'Ada Reed', text: 'I added them to the last line.' },
];

/** Comments, each with the name beside the picture. The name is read once. */
export function Comments(): React.ReactElement {
  return (
    <List>
      {COMMENTS.map(({ name, text }) => (
        <ListItem key={name} artwork={<Avatar name={name} size="small" isColored aria-hidden="true" />}>
          <ListItemLabel description={text}>{name}</ListItemLabel>
        </ListItem>
      ))}
    </List>
  );
}
