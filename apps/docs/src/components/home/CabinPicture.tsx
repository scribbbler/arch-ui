import React from 'react';
import './CabinPicture.css';

/** 1 is white, 2 is the lightest tint of the accent color, 8 the darkest. */
const tone = (step: 1 | 2 | 3 | 4 | 6 | 7 | 8) => ({ className: `docs-cabin-${step}` });
const line = { className: 'docs-cabin-line' };

const Tree = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <rect x="-3" y="-24" width="6" height="26" {...tone(8)} />
    <circle cx="0" cy="-44" r="24" {...tone(6)} />
    <circle cx="7" cy="-50" r="13" {...tone(4)} />
  </g>
);

const Pane = ({ x }: { x: number }) => (
  <g>
    <rect x={x} y={204} width={26} height={24} {...tone(2)} />
    <path d={`M${x + 13} 204v24M${x} 216h26`} {...line} />
  </g>
);

/** A drawing of a cabin, in the accent color of the theme. The words next to it say what it is. */
export default function CabinPicture(): React.ReactElement {
  return (
    <svg className="docs-cabin" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="300" {...tone(3)} />
      <circle cx="86" cy="74" r="30" {...tone(1)} />
      <path d="M0 200 90 130l80 60 90-80 140 90v100H0z" {...tone(4)} />
      <path d="M0 226c120-40 280-40 400-6v80H0z" {...tone(2)} />
      <Tree x={44} y={236} size={1.3} />
      <Tree x={352} y={232} size={1.5} />
      <Tree x={300} y={222} size={0.9} />
      <path d="M200 66 304 246H96z" {...tone(8)} />
      <path d="M200 98 286 246H114z" {...tone(6)} />
      <path d="M200 98 226 143H174z" {...tone(1)} />
      <path d="M200 98v45M187 120h26" {...line} />
      <path d="M150 184h100M138 204h124M126 224h148M162 164h76" {...line} opacity=".25" />
      <rect x="180" y="184" width="40" height="62" {...tone(8)} />
      <circle cx="212" cy="216" r="2.5" {...tone(1)} />
      <Pane x={142} />
      <Pane x={232} />
      <rect x="104" y="246" width="192" height="8" {...tone(7)} />
      <path d="M176 254h48l30 46h-104z" {...tone(1)} />
      <path d="M66 266q8-18 16 0M320 276q8-18 16 0M30 284q8-18 16 0" {...line} />
      <circle cx="30" cy="178" r="4" {...tone(1)} />
      <circle cx="58" cy="168" r="4" {...tone(1)} />
      <circle cx="342" cy="156" r="4" {...tone(1)} />
      <circle cx="368" cy="172" r="4" {...tone(1)} />
    </svg>
  );
}
