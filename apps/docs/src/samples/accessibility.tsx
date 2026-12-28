/* The live examples on the page of Accessibility. */
import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Input } from '../../../../packages/components/src/Input';
import { Field } from './form-field';
import './accessibility.css';

/** A form to try with only the keyboard. */
export function KeyboardForm(): React.ReactElement {
  return (
    <>
      <Field id="a11y-email" label="Email" error="Add the end of the address, like ada@example.com" required>
        <Input type="email" defaultValue="ada@example" />
      </Field>
      <Checkbox>Tell me when my order is ready</Checkbox>
      <div>
        <Button>Save</Button>
      </div>
    </>
  );
}

type Look = 'older' | 'wheelchair' | 'headscarf' | 'curls' | 'young';

const BLOCK = 'docs-accessibility-people';

/** One flat person, 60 wide and 100 high. */
function Person({ look, at }: { look: Look; at: number }): React.ReactElement {
  return (
    <g transform={`translate(${at * 60} 0)`} className={`${BLOCK}__person--${look}`}>
      {look === 'wheelchair' && <rect className={`${BLOCK}__chair`} x="13" y="56" width="34" height="44" rx="5" />}
      {look === 'older' && (
        <>
          <circle className={`${BLOCK}__hair`} cx="30" cy="19" r="7" />
          <circle className={`${BLOCK}__hair`} cx="30" cy="36" r="16" />
        </>
      )}
      {look === 'headscarf' && <path className={`${BLOCK}__scarf`} d="M30 18c13 0 18 10 18 21 0 14 4 20 4 29H8c0-9 4-15 4-29 0-11 5-21 18-21Z" />}
      {look === 'curls' &&
        [
          [18, 32],
          [21, 24],
          [30, 20],
          [39, 24],
          [42, 32],
        ].map(([x, y]) => <circle key={x} className={`${BLOCK}__hair`} cx={x} cy={y} r="8" />)}
      {look === 'young' && <path className={`${BLOCK}__hair`} d="M14 54V36c0-11 7-17 16-17s16 6 16 17v18Z" />}
      <path className={`${BLOCK}__body`} d="M8 100c0-24 8-36 22-36s22 12 22 36Z" />
      <path className={`${BLOCK}__skin`} d="M25 48h10v16c0 6-10 6-10 0Z" />
      <circle className={`${BLOCK}__skin`} cx="30" cy="40" r="13" />
      {look === 'wheelchair' && <path className={`${BLOCK}__hair`} d="M17 38c0-9 6-13 13-13s13 4 13 13c-6-1-10-3-13-6-3 3-7 5-13 6Z" />}
      {look === 'young' && <path className={`${BLOCK}__hair`} d="M17 38c0-9 6-13 13-13s13 4 13 13c-9 0-15-3-18-7-1 4-4 6-8 7Z" />}
      {look === 'older' && (
        <>
          <path className={`${BLOCK}__hair`} d="M17 36c1-8 6-11 13-11s12 3 13 11c-8-1-18-1-26 0Z" />
          <path className={`${BLOCK}__line`} d="M20 42a4 4 0 1 0 8 0 4 4 0 1 0-8 0M32 42a4 4 0 1 0 8 0 4 4 0 1 0-8 0M28 42h4" />
        </>
      )}
      {look === 'wheelchair' && (
        <>
          <rect className={`${BLOCK}__wheel`} x="3" y="70" width="8" height="34" rx="4" />
          <rect className={`${BLOCK}__wheel`} x="49" y="70" width="8" height="34" rx="4" />
        </>
      )}
      <path className={`${BLOCK}__line`} d="M26 47c2 2 6 2 8 0" />
    </g>
  );
}

/** A picture of a group. It means nothing here, so it is silent. */
export function People({ looks }: { looks: Look[] }): React.ReactElement {
  return (
    <svg className={BLOCK} viewBox={`0 0 ${looks.length * 60} 100`} aria-hidden="true">
      {looks.map((look, index) => (
        <Person key={index} look={look} at={index} />
      ))}
    </svg>
  );
}
