/* The live examples on the page of Alternative text, and the drawings in its do and don't pairs. */
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import './alternative-text.css';

const BLOCK = 'docs-alternative-text';

/** With a label, people hear it. Without one, the drawing is silent. */
export function CrackedPhone({ label }: { label?: string }): React.ReactElement {
  return (
    <svg viewBox="0 0 160 90" className="docs-drawing" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect x="57" y="5" width="46" height="80" rx="8" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M74 76h12" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M99 11l-9 9 2 9-11 5-1 11M92 29l7 5M81 34l-8-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* The pictures below have no text of their own. The line under each says what people hear. */

export function Backpack(): React.ReactElement {
  return (
    <svg viewBox="0 0 160 100" className={`${BLOCK}-picture`} aria-hidden="true">
      <path className={`${BLOCK}__line`} d="M70 20v-4a10 10 0 0 1 20 0v4" />
      <rect className={`${BLOCK}__dark`} x="44" y="52" width="12" height="28" rx="5" />
      <rect className={`${BLOCK}__dark`} x="104" y="52" width="12" height="28" rx="5" />
      <path className={`${BLOCK}__blue`} d="M54 88V44c0-14 10-24 26-24s26 10 26 24v44a4 4 0 0 1-4 4H58a4 4 0 0 1-4-4Z" />
      <rect className={`${BLOCK}__dark`} x="62" y="56" width="36" height="26" rx="5" />
      <path className={`${BLOCK}__zip`} d="M66 63h28M64 44h32" />
    </svg>
  );
}

const FLAGS = [0, 1, 2, 3, 4, 5];

export function Garland(): React.ReactElement {
  return (
    <svg viewBox="0 0 240 40" className={`${BLOCK}-garland`} aria-hidden="true">
      <path className={`${BLOCK}__line`} d="M0 6q120 16 240 0" />
      {FLAGS.map((flag) => (
        <path key={flag} className={`${BLOCK}__flag--${(flag % 3) + 1}`} d={`M${12 + flag * 38} ${flag % 5 === 0 ? 9 : 13}h26l-13 22Z`} />
      ))}
    </svg>
  );
}

export function DoorSign(): React.ReactElement {
  return (
    <svg viewBox="0 0 240 130" className={`${BLOCK}-picture ${BLOCK}-picture--door`} aria-hidden="true">
      <rect className={`${BLOCK}__glass`} x="24" y="0" width="192" height="130" />
      <g transform="rotate(-7 120 64)">
        <rect className={`${BLOCK}__paper`} x="66" y="34" width="108" height="58" rx="2" />
        <text className={`${BLOCK}__print`} x="120" y="54">
          OPEN
        </text>
        <text className={`${BLOCK}__print ${BLOCK}__print--small`} x="120" y="68">
          Mon to Fri, 9 AM to 6 PM
        </text>
        <text className={`${BLOCK}__print ${BLOCK}__print--small`} x="120" y="80">
          Sat, 10 AM to 2 PM
        </text>
      </g>
      <path className={`${BLOCK}__shine`} d="M100 0 40 130h34L134 0Z" />
    </svg>
  );
}

export function Lake(): React.ReactElement {
  return <img src={useBaseUrl('/img/components/landscape.svg')} alt="" className={`${BLOCK}-lake`} />;
}
