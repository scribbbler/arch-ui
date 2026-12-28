import React from 'react';
import { Display } from '../../../../../packages/components/src/Display';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';

/** The heading of a section, one sentence, and at most one button. */
export default function SectionTitle({
  id,
  title,
  text,
  children,
}: {
  id: string;
  title: string;
  text: React.ReactNode;
  children?: React.ReactNode;
}): React.ReactElement {
  return (
    <div className="home__title-row">
      <Display as="h2" className="home__heading">
        <span id={id}>{title}</span>
      </Display>
      <div className="home__title-side">
        <Paragraph className="home__lead">{text}</Paragraph>
        {children}
      </div>
    </div>
  );
}
