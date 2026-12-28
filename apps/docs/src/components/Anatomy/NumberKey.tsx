import React from 'react';
import type { Need } from './types';

export const NEED_WORDS: Record<Need, string> = { required: 'Required', optional: 'Optional' };

/** "Required" in red or "Optional" in blue. The word is always there, so nobody needs the color. */
export function NeedWord({ need }: { need: Need }): React.ReactElement {
  return <span className={`docs-anatomy__need docs-anatomy__need--${need}`}>{NEED_WORDS[need]}</span>;
}

/** What the numbers in a picture stand for. The CSS shows it when the names don't fit. */
export default function NumberKey({
  items,
}: {
  items: { number: number; words: React.ReactNode; need?: Need }[];
}): React.ReactElement {
  return (
    <ol className="docs-anatomy__key">
      {items.map(({ number, words, need }) => (
        <li key={number} className={need && `docs-anatomy__need--${need}`}>
          <span className="docs-anatomy__key-number">{number}</span>
          <span>{words}</span>
        </li>
      ))}
    </ol>
  );
}
