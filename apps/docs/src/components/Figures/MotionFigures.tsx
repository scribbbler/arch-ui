import React, { useState } from 'react';
import { Button } from '../../../../../packages/components/src/Button';
import Figure, { Panel } from './Figure';
import { readValues, type TokenValues } from './tokenValues';

/** The four numbers of `cubic-bezier(0.4, 0, 0.2, 1)`. */
const readCurve = (value: string) =>
  value
    .match(/^cubic-bezier\((.+)\)$/)?.[1]
    .split(',')
    .map(Number);

const mix = (first: number, second: number, at: number) =>
  3 * (1 - at) ** 2 * at * first + 3 * (1 - at) * at ** 2 * second + at ** 3;

/** How far a movement is after a part of its time, both from 0 to 1. */
function getProgress([x1, y1, x2, y2]: number[], time: number): number {
  let low = 0;
  let high = 1;
  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;
    if (mix(x1, x2, middle) < time) low = middle;
    else high = middle;
  }
  return mix(y1, y2, high);
}

const SPEEDS: Record<string, string> = {
  'motion-semantic-duration-fast': 'Fast',
  'motion-semantic-duration-normal': 'Normal',
  'motion-semantic-duration-slow': 'Slow',
  'motion-semantic-duration-slower': 'Slower',
};
/** Milliseconds between two marks. */
const TICK = 50;

/** The same way at each speed. The marks show where the dot is after equal times, so it can be read while still. */
export function Speeds({ values }: TokenValues): React.ReactElement {
  const [isMoved, setIsMoved] = useState(false);
  const tokens = readValues(values);
  const curve = tokens.map(([, value]) => readCurve(value)).find(Boolean) ?? [0, 0, 1, 1];
  const speeds = tokens.filter(([token]) => SPEEDS[token]).sort((a, b) => parseFloat(a[1]) - parseFloat(b[1]));
  return (
    <div className="docs-figure">
      <div className="docs-figure__content docs-speeds">
        {speeds.map(([token, value]) => {
          const count = Math.round(parseFloat(value) / TICK);
          return (
            <div key={token} className="docs-speeds__row">
              <div className="docs-figure__caption docs-speeds__name">
                <strong>{SPEEDS[token]}</strong>
                <span>{value}</span>
              </div>
              <div
                className={`docs-speeds__track docs-speeds__track--${SPEEDS[token].toLowerCase()}${isMoved ? ' docs-speeds__track--moved' : ''}`}
                aria-hidden="true"
              >
                <svg className="docs-speeds__marks">
                  {Array.from({ length: count + 1 }, (_, index) => (
                    <circle key={index} cx={`${100 * getProgress(curve, index / count)}%`} cy="50%" r="4" />
                  ))}
                </svg>
                <div className="docs-speeds__dot" />
              </div>
            </div>
          );
        })}
        <div className="docs-speeds__action">
          <Button size="compact" onClick={() => setIsMoved(!isMoved)}>
            Move them
          </Button>
        </div>
      </div>
    </div>
  );
}

const EASINGS: Record<string, { name: string; use: string }> = {
  default: { name: 'Default', use: 'Starts and stops softly' },
  enter: { name: 'Enter', use: 'Arrives fast, then slows down' },
  exit: { name: 'Exit', use: 'Leaves faster and faster' },
  settle: { name: 'Settle', use: 'Gets close at once, then slows down' },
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
      <div className="docs-figure__grid docs-figure__grid--four">
        {curves.map(({ name, use, points: [x1, y1, x2, y2] }) => (
          <Panel key={name} name={name} detail={use}>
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
