import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import type { AnatomyData } from '../Anatomy/types';
import Figure, { Panel } from './Figure';

/** `{ "spacing-component-xs": "4px" }`, which the build fills in (see site/page-pieces.js). */
interface TokenValues {
  values: string;
}

const readValues = (values: string) => Object.entries(JSON.parse(values) as Record<string, string>);

/* ─── Spacing ────────────────────────────────────────────────────────────────── */

/** Two real cards, with the space in and around them marked. */
export const spacingParts: AnatomyData = [
  {
    width: 'medium',
    show: () => (
      <Stack gap="spacing-component-md">
        {['Team meeting', 'Project review'].map((title) => (
          <Card key={title} padding="spacing-component-xl">
            <CardBody>
              <Stack className="docs-space__groups" gap="spacing-component-lg">
                <Stack className="docs-space__words" gap="spacing-component-sm">
                  <Heading level={3} size="xsmall">
                    {title}
                  </Heading>
                  <Paragraph>Friday, on a video call</Paragraph>
                </Stack>
                <Inline className="docs-space__buttons" gap="spacing-component-sm">
                  <Button size="compact">Join</Button>
                  <Button size="compact" kind="secondary">
                    Share
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Stack>
    ),
    parts: [
      {
        name: 'Inside a card',
        detail: 'Extra large',
        use: 'Keeps the content away from the edge.',
        find: '.superui-card__body',
        area: 'start',
        side: 'start',
      },
      {
        name: 'Title and text',
        detail: 'Small',
        use: 'They belong together, so they sit close.',
        find: '.docs-space__words',
        area: 'gap',
        side: 'end',
      },
      {
        name: 'Two groups',
        detail: 'Large',
        use: 'The buttons are a group of their own.',
        find: '.docs-space__groups',
        area: 'gap',
        side: 'end',
      },
      {
        name: 'Two buttons',
        detail: 'Small',
        use: 'Far enough apart to press the right one.',
        find: '.superui-card:last-child .docs-space__buttons',
        area: 'gap',
        side: 'bottom',
      },
      {
        name: 'Two cards',
        detail: 'Medium',
        use: 'Items in a list.',
        find: '.docs-anatomy__stage > .superui-stack',
        area: 'gap',
        side: 'end',
      },
    ],
  },
];

/** Every step of the scale as a bar, as long as the space it stands for. */
export function SpacingScale({ values }: TokenValues): React.ReactElement {
  const steps = readValues(values);
  return (
    <Figure label={`The steps from small to large: ${steps.map(([, value]) => value).join(', ')}.`}>
      <div className="docs-scale">
        {steps.map(([token, value]) => (
          <React.Fragment key={token}>
            <span className={`docs-scale__bar docs-scale__bar--${token}`} />
            <strong>{value}</strong>
            <code>{token}</code>
          </React.Fragment>
        ))}
      </div>
    </Figure>
  );
}

/* ─── Motion ─────────────────────────────────────────────────────────────────── */

const EASINGS: Record<string, { name: string; use: string }> = {
  default: { name: 'Default', use: 'Starts and stops softly' },
  enter: { name: 'Enter', use: 'Arrives fast, then slows down' },
  exit: { name: 'Exit', use: 'Leaves faster and faster' },
  settle: { name: 'Settle', use: 'Goes a little too far, then back' },
};

/** The path of a movement: time from left to right, the way from bottom to top. */
export function EasingCurves({ values }: TokenValues): React.ReactElement {
  const curves = readValues(values).flatMap(([token, value]) => {
    const easing = EASINGS[token.replace('motion-semantic-easing-', '')];
    const points = value
      .match(/^cubic-bezier\((.+)\)$/)?.[1]
      .split(',')
      .map(Number);
    return easing && points ? [{ ...easing, points }] : [];
  });
  return (
    <Figure
      label={`How each movement goes, from start to end. ${curves.map(({ name, use }) => `${name}: ${use.toLowerCase()}`).join('. ')}.`}
    >
      <div className="docs-figure__row docs-figure__row--fill">
        {curves.map(({ name, use, points: [x1, y1, x2, y2] }) => (
          <Panel
            key={name}
            caption={
              <>
                <strong>{name}</strong>
                <br />
                {use}
              </>
            }
          >
            <svg className="docs-curve" viewBox="-6 -14 112 120">
              <path className="docs-curve__frame" d="M0 0H100V100H0Z" />
              <path
                className="docs-curve__handle"
                d={`M0 100L${x1 * 100} ${100 - y1 * 100}M100 0L${x2 * 100} ${100 - y2 * 100}`}
              />
              <path
                className="docs-curve__line"
                d={`M0 100C${x1 * 100} ${100 - y1 * 100} ${x2 * 100} ${100 - y2 * 100} 100 0`}
              />
              <circle className="docs-curve__end" cx="0" cy="100" r="4" />
              <circle className="docs-curve__end" cx="100" cy="0" r="4" />
            </svg>
          </Panel>
        ))}
      </div>
    </Figure>
  );
}

/* ─── Elevation ──────────────────────────────────────────────────────────────── */

const LAYERS: Record<string, string> = {
  base: 'Page',
  dropdown: 'Menu',
  sticky: 'Bar that stays',
  overlay: 'Shade',
  modal: 'Dialog',
  popover: 'Popover',
  toast: 'Toast',
  tooltip: 'Tooltip',
};

/** What covers what. Each layer has its real `z-index`, so the picture is as true as the token. */
export function StackingOrder({ values }: TokenValues): React.ReactElement {
  const layers = readValues(values)
    .map(([token, value]) => ({ layer: token.replace('z-semantic-', ''), height: Number(value) }))
    .filter(({ layer }) => LAYERS[layer])
    .sort((a, b) => a.height - b.height);
  return (
    <Figure label={`From the back to the front: ${layers.map(({ layer }) => LAYERS[layer].toLowerCase()).join(', ')}.`}>
      <div className="docs-layers">
        {layers.map(({ layer, height }) => (
          <div key={layer} className={`docs-layers__layer docs-layers__layer--${layer}`}>
            <span>{LAYERS[layer]}</span>
            <span>{height}</span>
          </div>
        ))}
      </div>
    </Figure>
  );
}

/* ─── Typography ─────────────────────────────────────────────────────────────── */

const WORD_SIZE = 96;
const BASELINE = 104;
/** This line nearly touches the one above it, so its name is on the other side. */
const CAPITALS = 'Capitals';

interface TextLine {
  name: string;
  y: number;
}

/** One word with the lines that letters stand on and reach to, measured in the real font. */
export function TextAnatomy(): React.ReactElement {
  const wordRef = useRef<SVGTextElement>(null);
  const [lines, setLines] = useState<TextLine[]>([]);
  useEffect(() => {
    const measure = () => {
      const context = document.createElement('canvas').getContext('2d');
      if (!wordRef.current || !context) return;
      const { fontFamily, fontWeight } = getComputedStyle(wordRef.current);
      context.font = `${fontWeight} ${WORD_SIZE}px ${fontFamily}`;
      const top = (letter: string) => BASELINE - context.measureText(letter).actualBoundingBoxAscent;
      setLines([
        { name: 'Ascender', y: top('h') },
        { name: CAPITALS, y: top('H') },
        { name: 'x-height', y: top('x') },
        { name: 'Baseline', y: BASELINE },
        { name: 'Descender', y: BASELINE + context.measureText('g').actualBoundingBoxDescent },
      ]);
    };
    void document.fonts?.ready.then(measure);
  }, []);
  return (
    <Figure label="The word Height. Letters stand on the baseline. The x-height is the top of small letters like e. Capitals reach to the top of the H, and the ascender the top of the h. The descender is the end of the g.">
      <svg className="docs-word" viewBox="-84 0 532 140">
        {lines.map((line) => (
          <g key={line.name}>
            <path className="docs-word__line" d={`M4 ${line.y}H340`} />
            <text
              className={`docs-word__name${line.name === CAPITALS ? ' docs-word__name--start' : ''}`}
              x={line.name === CAPITALS ? -2 : 346}
              y={line.y + 4}
            >
              {line.name}
            </text>
          </g>
        ))}
        <text ref={wordRef} className="docs-word__word" x="10" y={BASELINE} fontSize={WORD_SIZE}>
          Height
        </text>
      </svg>
    </Figure>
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
