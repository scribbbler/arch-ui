import React from 'react';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { hasDrawings } from './BadgeIllustration';

/** Whose drawings these are. A build without them says so instead. Once on each tab that shows a badge. */
export default function BadgeCredit({ isCaption = false, pictures }: {
  /** Small and gray, close to the example above it. */
  isCaption?: boolean;
  /** Which pictures have a badge, such as "Card and Empty state", where most have none. */
  pictures?: string;
}): React.ReactElement {
  const words = hasDrawings ? (
    <>
      {pictures ? `The badges in ${pictures}` : 'These badges'} are drawn by Uber and used here for now. They aren’t part of Super UI or its license, so please don’t copy them.
    </>
  ) : (
    <>{pictures ? `The badges in ${pictures}` : 'The drawings'} aren’t in this copy of the website. A gray shape stands in for each one.</>
  );
  if (!isCaption) return <p>{words}</p>;
  return (
    <Paragraph size="small" color="color-text-subtle" className={`docs-badge-credit${pictures ? ' docs-badge-credit--page' : ''}`}>
      {words}
    </Paragraph>
  );
}
