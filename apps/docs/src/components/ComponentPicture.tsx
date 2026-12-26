import React from 'react';
import { WidgetsIcon } from '@superuikit/icons/WidgetsIcon';
import { content } from './pictures/content';
import { controls } from './pictures/controls';
import { messages } from './pictures/messages';
import SmallPicture from './SmallPicture';

const PICTURES = { ...controls, ...messages, ...content };

/**
 * The picture of a component. It is the real one, drawn smaller, so it always looks like what
 * you get. A new component shows an icon until someone adds its picture.
 */
export default function ComponentPicture({ page }: { page: string }): React.ReactElement {
  const picture = PICTURES[page];
  return (
    <SmallPicture isWide={picture?.isWide} isFull={picture?.isFull}>
      {picture ? picture.show() : <WidgetsIcon />}
    </SmallPicture>
  );
}
