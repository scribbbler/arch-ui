/* The live example on the page of Long list. */
import React, { useRef } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { useWindowing } from '../../../../packages/components/src/windowing';
import './long-list.css';

const NAMES = ['Ada Reed', 'Omar Haddad', 'Mei Tanaka', 'Lucia Ferri', 'Jonas Berg', 'Priya Nair'];
const NOTES = ['Thank you!', 'Can we move the meeting to Thursday? Two people are away on Wednesday, and we need everyone there.', ''];

/** 10,000 rows of different heights, in a frame that scrolls. */
export function Messages({ name = 'Messages' }: { name?: string }): React.ReactElement {
  const frame = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const { parts, getItemProps, scrollToIndex } = useWindowing({
    count: 10_000,
    scrollRef: frame,
    listRef: list,
    itemSize: 48,
    hasChangingSizes: true,
  });
  return (
    <>
      <div ref={frame} className="docs-messages" role="region" aria-label={name} tabIndex={0}>
        <ul ref={list}>
          {parts.map((part) =>
            part.type === 'gap' ? (
              <li
                key={part.key}
                className="docs-messages__gap"
                aria-hidden="true"
                /* Changes while people scroll, so it can't be in the stylesheet. */
                style={{ '--docs-gap': `${part.size}px` } as React.CSSProperties}
              />
            ) : (
              <li key={part.key} {...getItemProps(part.index)}>
                Message {part.index + 1}: {NAMES[part.index % NAMES.length]}. {NOTES[part.index % NOTES.length]}
              </li>
            ),
          )}
        </ul>
      </div>
      <div>
        <Button kind="secondary" size="small" onClick={() => scrollToIndex(4999, { align: 'start' })}>
          Go to message 5,000
        </Button>
      </div>
    </>
  );
}
