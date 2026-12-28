import React from 'react';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { hasDrawings } from './BadgeIllustration';

/** Whose drawings these are. A build without them says so instead. Once on each tab that shows a badge. */
export default function BadgeCredit({ isCaption = false }: {
  /** Small and gray, close to the example above it. */
  isCaption?: boolean;
}): React.ReactElement {
  const words = hasDrawings ? (
    <>
      These badges are drawn by Uber and used here for now. They aren’t part of Super UI or its license, so please don’t copy them.
    </>
  ) : (
    <>The drawings aren’t in this copy of the website. A gray shape stands in for each one.</>
  );
  if (!isCaption) return <p>{words}</p>;
  return (
    <Paragraph size="small" color="color-text-subtle" className="docs-badge-credit">
      {words}
    </Paragraph>
  );
}
