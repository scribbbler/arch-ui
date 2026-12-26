import React, { useId } from 'react';
import { drawPot, VIEW, type PotSize } from './pot-shape';
import './Pot.css';

/** A pot with glaze in the accent color. Without a label it is only decoration. */
export default function Pot({ label, ...size }: PotSize & { label?: string }): React.ReactElement {
  const id = `pot-${useId().replaceAll(':', '')}`;
  const { body, glaze, handle, rim, foot } = drawPot(size);
  const { width, height, center, floor } = VIEW;
  return (
    <svg
      className="docs-pot"
      viewBox={`0 0 ${width} ${height}`}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <clipPath id={id}>
        <path className="docs-pot__line" d={body} />
      </clipPath>
      <ellipse className="docs-pot__shadow" cx={center} cy={floor} {...foot} />
      <path className={`docs-pot__handle docs-pot__handle--${size.shape}`} d={handle} />
      <path className="docs-pot__clay docs-pot__line" d={body} />
      <g clipPath={`url(#${id})`}>
        <path className="docs-pot__glaze docs-pot__line" d={glaze} />
      </g>
      <ellipse className="docs-pot__glaze" cx={center} {...rim} />
      <ellipse className="docs-pot__inside" cx={center} cy={rim.cy} rx={rim.rx * 0.9} ry={rim.ry * 0.78} />
    </svg>
  );
}
