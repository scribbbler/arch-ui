import React from 'react';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/motion.css';

/* A movement as three small pictures, 88 by 120. Gray stands still and blue moves. */

type Box = [x: number, y: number, width: number, height: number];

const still = (boxes: Box[], kind: 'still' | 'gone' = 'still') =>
  boxes.map(([x, y, width, height]) => (
    <rect key={`${x} ${y}`} className={`docs-motion-${kind}`} x={x} y={y} width={width} height={height} rx={2} />
  ));

const moving = ([x, y, width, height]: Box, kind: 'moving' | 'gone' | 'ghost' = 'moving') => (
  <rect className={`docs-motion-${kind}`} x={x} y={y} width={width} height={height} rx={3} />
);

/** An arrow along a line. The two short lines at its end point the way. */
const way = (line: string, end: string) => <path className="docs-motion-way" d={`${line}${end}`} />;

const words = (text: string, isFaded = false) => (
  <text className={`docs-motion-words${isFaded ? ' docs-motion-words--faded' : ''}`} x={44} y={66}>
    {text}
  </text>
);

function Film({
  label,
  pictures,
  names = ['1', '2', '3'],
}: {
  /** What happens, for people who listen. */
  label: string;
  pictures: React.ReactNode[];
  names?: string[];
}): React.ReactElement {
  return (
    <div className="docs-motion-film" role="img" aria-label={label}>
      {pictures.map((picture, index) => (
        <div key={names[index]} className="docs-motion-film__picture">
          <svg viewBox="0 0 88 120" aria-hidden="true">
            {picture}
          </svg>
          {names[index]}
        </div>
      ))}
    </div>
  );
}

const show = (label: string, pictures: React.ReactNode[], names?: string[]) => () => (
  <Film label={label} pictures={pictures} names={names} />
);

/* ─── Where things come from ─────────────────────────────────────────────────── */

const LINES: Box[] = [
  [8, 10, 40, 8],
  [8, 28, 72, 5],
  [8, 40, 72, 5],
  [8, 52, 60, 5],
  [8, 72, 72, 5],
  [8, 84, 72, 5],
  [8, 96, 50, 5],
];
const PAGE = still(LINES);
/** The page while it moves too. */
const LOOSE_PAGE = still(LINES, 'gone');
const ALBUM = still([
  [8, 12, 34, 28],
  [46, 12, 34, 28],
  [8, 46, 34, 28],
  [8, 80, 34, 28],
  [46, 80, 34, 28],
]);

/* ─── A bell that rings ──────────────────────────────────────────────────────── */

const LESSON = still([
  [8, 60, 72, 5],
  [8, 72, 72, 5],
  [8, 84, 72, 5],
  [8, 96, 46, 5],
]);
const bell = (angle: number) => (
  <>
    <g className="docs-motion-bell" transform={`rotate(${angle} 44 28)`}>
      <NotificationsIcon x={30} y={14} width={28} height={28} />
    </g>
    {angle !== 0 && <path className="docs-motion-way" d="M22 20q-4 8 0 16M66 20q4 8 0 16" />}
    {LESSON}
  </>
);
const TIMES = ['Now', '1 second', '1 minute'];

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Direction: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show('A small photo in an album grows until it fills the screen.', [
          <>
            {ALBUM}
            {moving([46, 46, 34, 28])}
          </>,
          <>
            {ALBUM}
            {moving([24, 30, 58, 56])}
          </>,
          moving([4, 12, 80, 96]),
        ]),
        reason: 'The photo grows out of its small picture, so people know how to get back.',
      },
      dont: {
        show: show('An album, and then suddenly one large photo.', [
          <>
            {ALBUM}
            {moving([46, 46, 34, 28])}
          </>,
          <>
            {ALBUM}
            {moving([46, 46, 34, 28])}
          </>,
          moving([4, 12, 80, 96]),
        ]),
        reason: 'The album is suddenly gone. Is this another page?',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: show('A card goes up, and then to the side.', [
          moving([8, 84, 32, 26]),
          <>
            {moving([8, 84, 32, 26], 'ghost')}
            {way('M24 80V44', 'm-5 5 5-5 5 5')}
            {moving([8, 10, 32, 26])}
          </>,
          <>
            {moving([8, 10, 32, 26], 'ghost')}
            {way('M24 46H62', 'm-5-5 5 5-5 5')}
            {moving([48, 10, 32, 26])}
          </>,
        ]),
        reason: 'First up, then to the side. The eye can follow it.',
      },
      dont: {
        show: show('A card flies across the screen, from corner to corner.', [
          moving([8, 84, 32, 26]),
          <>
            {moving([8, 84, 32, 26], 'ghost')}
            {way('M30 80 38 70', 'm-7 1 7-1 0 7')}
            {moving([28, 42, 32, 26])}
          </>,
          <>
            {moving([28, 42, 32, 26], 'ghost')}
            {moving([48, 10, 32, 26])}
          </>,
        ]),
        reason: 'It flies over everything, from corner to corner, and people lose it.',
      },
    },
  ],
  'One at a time': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show('A panel comes in from the side, and the page stands still.', [
          PAGE,
          <>
            {PAGE}
            {moving([62, 0, 26, 120])}
            {way('M56 60H40', 'm5-5-5 5 5 5')}
          </>,
          <>
            {PAGE}
            {moving([36, 0, 52, 120])}
          </>,
        ]),
        reason: 'Only the panel moves. The page behind it stands still.',
      },
      dont: {
        show: show('A panel, a bar and the page all move at the same time.', [
          PAGE,
          <>
            <g transform="translate(-14 14)">{LOOSE_PAGE}</g>
            {moving([62, 0, 26, 120])}
            {moving([0, 0, 56, 12])}
            {way('M56 60H40', 'm5-5-5 5 5 5')}
            {way('M28 16V32', 'm-5-5 5 5 5-5')}
          </>,
          <>
            <g transform="translate(-28 28)">{LOOSE_PAGE}</g>
            {moving([36, 0, 52, 120])}
            {moving([0, 0, 32, 24])}
          </>,
        ]),
        reason: 'The panel, a bar and the page all move at once. Where should people look?',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: show('The word Monday fades, and then the word Tuesday comes.', [words('Monday'), words('Monday', true), words('Tuesday')]),
        reason: 'The old words fade first. Then the new ones come.',
      },
      dont: {
        show: show('The words Monday and Tuesday lie on top of each other.', [
          words('Monday'),
          <>
            {words('Monday')}
            {words('Tuesday')}
          </>,
          words('Tuesday'),
        ]),
        reason: 'For a moment, both lie on top of each other, and nobody can read them.',
      },
    },
  ],
  'The end': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show('A bell rings for one second, and then rests.', [bell(-18), bell(18), bell(0)], TIMES),
        reason: 'The bell rings for a second and rests. People can read on.',
      },
      dont: {
        show: show('A bell still rings after one minute.', [bell(-18), bell(18), bell(-18)], TIMES),
        reason: 'After a minute it still rings, and keeps pulling the eye away from the text.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: show('A message slides in from below, and later fades.', [
          <>
            {PAGE}
            {moving([8, 100, 72, 20])}
            {way('M44 96V82', 'm-5 5 5-5 5 5')}
          </>,
          <>
            {PAGE}
            {moving([8, 88, 72, 20])}
          </>,
          <>
            {PAGE}
            {moving([8, 88, 72, 20], 'gone')}
          </>,
        ]),
        reason: 'The message slides in, so people see it. Then it only fades.',
      },
      dont: {
        show: show('A message slides in from below, and later jumps off the screen.', [
          <>
            {PAGE}
            {moving([8, 100, 72, 20])}
            {way('M44 96V82', 'm-5 5 5-5 5 5')}
          </>,
          <>
            {PAGE}
            {moving([8, 88, 72, 20])}
          </>,
          <>
            {PAGE}
            {moving([8, 88, 72, 20], 'ghost')}
            <g transform="rotate(-14 60 50)">{moving([30, 40, 72, 20])}</g>
            {way('M14 84q6-26 14-4 6-28 14-14', 'm-7-1 7 1 1-7')}
          </>,
        ]),
        reason: 'It jumps on its way out. The message is over, but everyone looks up again.',
      },
    },
  ],
};
