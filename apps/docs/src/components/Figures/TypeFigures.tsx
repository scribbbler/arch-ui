import React, { useEffect, useRef, useState } from 'react';
import { Display } from '../../../../../packages/components/src/Display';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import Anatomy from '../Anatomy';
import type { AnatomyData } from '../Anatomy/types';
import Figure, { Panel } from './Figure';
import { readValues, type TokenValues } from './tokenValues';

/** The three kinds of text that most pages have. */
export const introParts: AnatomyData = [
  {
    width: 'small',
    show: () => (
      <Stack gap="spacing-component-md">
        <Heading level={2} size="medium">
          Plan your first project
        </Heading>
        <Paragraph>Add the tasks, invite your team and choose a date.</Paragraph>
        <Label size="small" color="color-text-subtle">
          Saturday, 10 in the morning
        </Label>
      </Stack>
    ),
    parts: [
      { name: 'Heading', use: 'Big and bold. It says what this is about.', find: '.superui-heading', side: 'start' },
      { name: 'Paragraph', use: 'Plain text that explains.', find: '.superui-paragraph', side: 'end' },
      { name: 'Label', use: 'Small text that adds a detail.', find: '.superui-label', side: 'start' },
    ],
  },
];

interface TextStyle {
  size: 'large' | 'medium' | 'small' | 'xsmall';
  name: string;
  words: string;
  use: string;
}

const HEADINGS: TextStyle[] = [
  { size: 'large', name: 'Large', words: 'Your projects', use: 'The name of a page.' },
  { size: 'small', name: 'Small', words: 'Tasks this week', use: 'A smaller section.' },
  { size: 'xsmall', name: 'Extra small', words: 'Write the report', use: 'The name of a card.' },
];

const PARAGRAPHS: TextStyle[] = [
  { size: 'large', name: 'Large', words: 'All the work of your team.', use: 'The first lines of a page.' },
  { size: 'medium', name: 'Medium', words: 'Ada shares the plan on Friday.', use: 'Almost everything.' },
  { size: 'small', name: 'Small', words: 'Only your team can see this.', use: 'Notes and help.' },
  { size: 'xsmall', name: 'Extra small', words: 'Last changed on 3 May.', use: 'The fine print.' },
];

const DISPLAYS: TextStyle[] = [
  { size: 'xsmall', name: 'Extra small', words: 'Made for everyone', use: 'One line that welcomes people.' },
];

/** Lines of text, each with its style and the font size of that token. */
function drawStyles(
  styles: TextStyle[],
  kind: string,
  values: string,
  show: (style: TextStyle) => React.ReactElement,
): AnatomyData {
  const sizes = Object.fromEntries(readValues(values));
  return [
    {
      width: 'small',
      show: () => <Stack gap="spacing-component-xl">{styles.map(show)}</Stack>,
      parts: styles.map(({ size, name, use }, index) => ({
        name,
        detail: sizes[`typography-scale-${kind}-${size}-font-size`],
        use,
        find: `.docs-type--${size}`,
        side: index % 2 ? 'end' : 'start',
      })),
    },
  ];
}

export function HeadingStyles({ values }: TokenValues): React.ReactElement {
  const [drawings] = useState(() =>
    drawStyles(HEADINGS, 'heading', values, ({ size, words }) => (
      <Heading key={size} className={`docs-type--${size}`} level={3} size={size}>
        {words}
      </Heading>
    )),
  );
  return <Anatomy title="Three headings" drawings={drawings} />;
}

export function ParagraphStyles({ values }: TokenValues): React.ReactElement {
  const [drawings] = useState(() =>
    drawStyles(PARAGRAPHS, 'paragraph', values, ({ size, words }) => (
      <Paragraph key={size} className={`docs-type--${size}`} size={size}>
        {words}
      </Paragraph>
    )),
  );
  return <Anatomy title="Four paragraphs" drawings={drawings} />;
}

export function DisplayStyles({ values }: TokenValues): React.ReactElement {
  const [drawings] = useState(() =>
    drawStyles(DISPLAYS, 'display', values, ({ size, words }) => (
      <Display key={size} className={`docs-type--${size}`} size={size}>
        {words}
      </Display>
    )),
  );
  return <Anatomy title="A display line" drawings={drawings} />;
}

const PRICES = ['$1,111.10', '$948.75', '$20.18'];

/** The same prices with usual numbers, and with numbers that are all equally wide. */
export function NumberWidths(): React.ReactElement {
  return (
    <Figure label="The same three prices twice. With usual numbers the digits don’t line up. With numbers of equal width they do.">
      <div className="docs-figure__row">
        {[false, true].map((isMono) => (
          <Panel
            key={String(isMono)}
            name={isMono ? 'Monospaced' : 'Usual'}
            detail={isMono ? 'Digits line up' : 'Digits shift'}
          >
            <Stack className="docs-prices" gap="spacing-component-sm" align="end">
              {PRICES.map((price) => (
                <Label key={price} size="large" isMono={isMono}>
                  {price}
                </Label>
              ))}
            </Stack>
          </Panel>
        ))}
      </div>
    </Figure>
  );
}

const WORD_SIZE = 96;
const BASELINE = 104;
const LINE_END = 242;

/** The heights of letters. The first two nearly touch, so one has its name on the other side. */
const HEIGHTS = [
  { name: 'Ascender', use: 'The top of tall letters, like h.' },
  { name: 'Capitals', use: 'The top of big letters, like H.', isAtStart: true },
  { name: 'x-height', use: 'The top of small letters, like g.' },
  { name: 'Baseline', use: 'Letters stand on it.' },
  { name: 'Descender', use: 'The end of letters that go down, like g.' },
];

/** One word with the lines that letters stand on and reach to, measured in the real font. On a phone it has numbers. */
export function TextAnatomy(): React.ReactElement {
  const wordRef = useRef<SVGTextElement>(null);
  const [heights, setHeights] = useState<number[]>([]);
  useEffect(() => {
    const measure = () => {
      const context = document.createElement('canvas').getContext('2d');
      if (!wordRef.current || !context) return;
      const { fontFamily, fontWeight } = getComputedStyle(wordRef.current);
      context.font = `${fontWeight} ${WORD_SIZE}px ${fontFamily}`;
      const top = (letter: string) => BASELINE - context.measureText(letter).actualBoundingBoxAscent;
      const end = BASELINE + context.measureText('g').actualBoundingBoxDescent;
      setHeights([top('h'), top('H'), top('x'), BASELINE, end]);
    };
    void document.fonts?.ready.then(measure);
  }, []);
  const word = (
    <text ref={wordRef} className="docs-word__word" x="10" y={BASELINE} fontSize={WORD_SIZE}>
      High
    </text>
  );
  return (
    <div className="docs-anatomy">
      <div
        className="docs-anatomy__panel"
        role="img"
        aria-label="The word High with a line at each height of its letters. The list below has the same lines."
      >
        <div className="docs-figure__content" aria-hidden="true">
          <svg className="docs-word docs-word--names" viewBox="-92 0 432 136">
            {heights.map((y, index) => {
              const { name, isAtStart } = HEIGHTS[index];
              return (
                <g key={name}>
                  <path className="docs-word__line" d={`M4 ${y}H${LINE_END}`} />
                  <text
                    className={`docs-word__name${isAtStart ? ' docs-word__name--start' : ''}`}
                    x={isAtStart ? -2 : LINE_END + 6}
                    y={y + 5}
                  >
                    {name}
                  </text>
                </g>
              );
            })}
            {word}
          </svg>
          <svg className="docs-word docs-word--numbers" viewBox="-28 0 328 140">
            {heights.map((y, index) => {
              const { name, isAtStart } = HEIGHTS[index];
              /* These are close to the line above them, so their numbers are further out. */
              const end = name === 'x-height' || name === 'Descender' ? LINE_END + 28 : LINE_END;
              const x = isAtStart ? -12 : end + 12;
              return (
                <g key={name}>
                  <path className="docs-word__line" d={`M0 ${y}H${end}`} />
                  <circle className="docs-word__marker" cx={x} cy={y} r="12" />
                  <text className="docs-word__number" x={x} y={y} dominantBaseline="central">
                    {index + 1}
                  </text>
                </g>
              );
            })}
            {word}
          </svg>
        </div>
      </div>
      <ol className="docs-anatomy__parts docs-anatomy__parts--plain">
        {HEIGHTS.map(({ name, use }) => (
          <li key={name}>
            <strong>{name}</strong> <span className="docs-anatomy__use">{use}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A real page with each kind of text named, from the most important to the least. */
export const hierarchyParts: AnatomyData = [
  {
    width: 'small',
    show: () => (
      <Stack gap="spacing-component-lg">
        <Heading level={2} size="large">
          Plan your project
        </Heading>
        <Paragraph size="large">Start with the tasks. You can change them later.</Paragraph>
        <Heading className="docs-hierarchy__section" level={3} size="small">
          Invite your team
        </Heading>
        <Paragraph className="docs-hierarchy__text">Everyone can see and change them.</Paragraph>
        <Label size="small" color="color-text-subtle">
          Last changed on Friday
        </Label>
      </Stack>
    ),
    parts: [
      {
        name: 'Page title',
        detail: 'Heading, large',
        use: 'Says what the page is about. There is only one.',
        find: '.superui-heading',
        side: 'start',
      },
      {
        name: 'Introduction',
        detail: 'Paragraph, large',
        use: 'The first lines, for people who only look around.',
        find: '.superui-paragraph',
        side: 'end',
      },
      {
        name: 'Section title',
        detail: 'Heading, small',
        use: 'Lets people jump to what they need.',
        find: '.docs-hierarchy__section',
        side: 'start',
      },
      {
        name: 'Text',
        detail: 'Paragraph, medium',
        use: 'Everything else that people read.',
        find: '.docs-hierarchy__text',
        side: 'end',
      },
      {
        name: 'Detail',
        detail: 'Label, small',
        use: 'Nice to know. People can skip it.',
        find: '.superui-label',
        side: 'start',
      },
    ],
  },
];
