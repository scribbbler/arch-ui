import React, { useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, useWindowing } from '@superuikit/components';

const topics = ['Sales', 'Support', 'Storage', 'Orders', 'Visits', 'Payments'];
const notes = ['Checked.', 'Some numbers are still missing, because two teams have not sent theirs yet.', ''];

interface LongListProps {
  count: number;
  hasChangingSizes: boolean;
}

function LongList({ count, hasChangingSizes }: LongListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const { parts, getItemProps, scrollToIndex } = useWindowing({
    count,
    scrollRef,
    listRef,
    itemSize: 44,
    hasChangingSizes,
  });
  return (
    <>
      <style>{`
        .long-list { block-size: 320px; overflow: auto; border: 1px solid var(--color-border-default); }
        .long-list ul { margin: 0; padding: 0; list-style: none; }
        .long-list li[data-window-index] { box-sizing: border-box; min-block-size: 44px; padding: 12px 16px; border-block-end: 1px solid var(--color-border-subtle); }
        .long-list li[aria-hidden] { block-size: var(--gap); }
      `}</style>
      <Button kind="secondary" size="compact" onClick={() => scrollToIndex(count - 1)}>
        Go to the last report
      </Button>
      {/* The frame takes focus, so people can scroll it with the arrow keys. */}
      <div ref={scrollRef} className="long-list" role="region" aria-label="Reports" tabIndex={0}>
        <ul ref={listRef}>
          {parts.map((part) =>
            part.type === 'gap' ? (
              <li key={part.key} aria-hidden="true" style={{ '--gap': `${part.size}px` } as React.CSSProperties} />
            ) : (
              <li key={part.key} {...getItemProps(part.index)}>
                Report {part.index + 1}: {topics[part.index % topics.length]}.{' '}
                {hasChangingSizes && notes[part.index % notes.length]}
              </li>
            )
          )}
        </ul>
      </div>
    </>
  );
}

const meta = {
  title: 'Data and Tables/Long list (useWindowing)',
  component: LongList,
  args: { count: 10000, hasChangingSizes: false },
} satisfies Meta<typeof LongList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneHeight: Story = {};
export const ChangingHeights: Story = { args: { hasChangingSizes: true } };
