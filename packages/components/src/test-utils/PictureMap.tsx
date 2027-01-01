import React from 'react';

/**
 * A plain drawing of a town by a river, for stories and docs. It isn't a real map and isn't
 * exported. The parts go on top of it, in pixels from its top left corner.
 */
export interface PictureMapProps {
  children?: React.ReactNode;
  /** Draws a light or a dark map, whatever the theme of the parts. Follows the theme if left out. */
  tone?: 'light' | 'dark';
  /** Grows the drawing from its top left corner. */
  zoom?: number;
}

const box: React.CSSProperties = {
  position: 'relative',
  overflow: 'hidden',
  height: 'var(--size-container-small)',
  borderRadius: 'var(--radius-component-medium)',
  border: 'var(--border-width-default) solid var(--color-border-default)',
};

const ROADS = ['M0 96 H1400', 'M0 236 H1400', 'M92 0 V320', 'M236 0 V320', 'M420 0 V320', 'M620 0 V320', 'M820 0 V320', 'M1020 0 V320', 'M1220 0 V320'];
const RIVER = 'M0 168 C120 130 190 210 320 170 S560 130 700 172 S980 210 1400 150';
const BLOCKS = [
  [12, 14, 62, 64], [112, 14, 46, 28], [166, 14, 52, 64], [112, 50, 46, 28], [256, 14, 146, 30], [256, 54, 66, 26],
  [440, 14, 80, 64], [532, 14, 70, 64], [640, 14, 160, 64], [840, 14, 160, 64], [12, 254, 62, 54], [112, 254, 104, 24],
  [440, 254, 160, 54], [640, 254, 70, 54], [722, 254, 80, 54], [840, 254, 160, 54], [1040, 14, 160, 64], [1040, 254, 160, 54],
];

export function PictureMap({ children, tone, zoom = 1 }: PictureMapProps) {
  const picture: React.CSSProperties = {
    position: 'absolute',
    inset: '0 auto auto 0',
    maxWidth: 'none',
    transform: `scale(${zoom})`,
    transformOrigin: '0 0',
  };
  return (
    <div style={box}>
      <svg data-theme={tone} width="1400" height="320" viewBox="0 0 1400 320" aria-hidden="true" style={picture}>
        <rect width="1400" height="320" fill="var(--color-background-subtle)" />
        <rect x="256" y="254" width="146" height="54" rx="8" fill="var(--color-background-muted)" />
        <path d={RIVER} fill="none" stroke="var(--color-background-track)" strokeWidth="34" />
        {ROADS.map((d) => <path key={d} d={d} fill="none" stroke="var(--color-border-default)" strokeWidth="14" />)}
        {ROADS.map((d) => <path key={d} d={d} fill="none" stroke="var(--color-background-default)" strokeWidth="12" />)}
        {BLOCKS.map(([x, y, width, height]) => (
          <rect key={`${x} ${y}`} x={x} y={y} width={width} height={height} rx="3" fill="var(--color-background-muted)" />
        ))}
      </svg>
      {children}
    </div>
  );
}
