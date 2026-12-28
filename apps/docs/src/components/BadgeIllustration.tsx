import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import data from '@generated/super-ui-site/default/badges.json';
import './BadgeIllustration.css';

export type BadgeIllustrationSize = 40 | 48 | 56 | 64 | 80 | 96;

/** The names in site/badges.js. The drawings are not in this repository, so a build can be without them. */
const badges = data as { hasDrawings: boolean; pictures: string[]; status: string[] };
export const { hasDrawings, pictures, status } = badges;

/** The sign in these drawings is a hole, so the color behind them shows through. */
const WITH_HOLES = ['information'];

/** A badge illustration, or a gray shape in its place. The words beside it say the same, so nobody hears about it. */
export function BadgeIllustration({ name, size = 48, className }: {
  name: string;
  size?: BadgeIllustrationSize;
  /** Only to show a mistake. */
  className?: string;
}): React.ReactElement {
  const address = useBaseUrl(`/img/badges/${name}.svg`);
  if (![...pictures, ...status].includes(name)) throw new Error(`There is no badge "${name}" in site/badges.js.`);
  const classes = ['docs-badge-illustration', className].filter(Boolean).join(' ');
  if (!hasDrawings)
    return (
      <svg className={classes} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <rect className="docs-badge-illustration__placeholder" width="48" height="48" rx="8" />
      </svg>
    );
  return (
    <span
      className={[classes, 'docs-badge-illustration--drawing', WITH_HOLES.includes(name) && 'docs-badge-illustration--round-back'].filter(Boolean).join(' ')}
    >
      <img src={address} width={size} height={size} alt="" />
    </span>
  );
}
