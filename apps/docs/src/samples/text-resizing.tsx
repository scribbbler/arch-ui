/* The live examples on the page of Text resizing. The do and don't pairs use its styles too. */
import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Tag } from '../../../../packages/components/src/Tag';
import './text-resizing.css';

/** Tags and buttons that move to a new line when there is no room. */
export function Review(): React.ReactElement {
  return (
    <>
      <Inline gap="spacing-component-medium">
        <Tag>In review</Tag>
        <Tag>Due on Saturday</Tag>
        <Tag>High priority</Tag>
      </Inline>
      <Inline gap="spacing-component-medium">
        <Button>Approve changes</Button>
        <Button kind="secondary">Ask a question</Button>
      </Inline>
    </>
  );
}

/** Everything inside is twice as large, as if people had zoomed in. */
export function Zoomed({ children }: { children: React.ReactNode }): React.ReactElement {
  return <div className="docs-text-resizing-zoomed">{children}</div>;
}
