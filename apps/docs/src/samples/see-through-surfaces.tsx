/* The live examples on the page of Translucent surfaces. The do and don't pairs use `Photo` and `Surface` too. */
import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import './see-through-surfaces.css';

export type Level = 'thin' | 'medium' | 'thick';

const BLOCK = 'docs-see-through-surfaces';

/** One of the three surfaces. It takes the color of its text from us too. */
export function Surface({ level, children }: { level: Level; children: React.ReactNode }): React.ReactElement {
  return <div className={`${BLOCK}-surface ${BLOCK}-surface--${level}`}>{children}</div>;
}

/** A photo with things on it. `isLow` puts them at the bottom. */
export function Photo({
  name = 'landscape',
  isLow = false,
  children,
}: {
  name?: 'landscape' | 'mountains';
  isLow?: boolean;
  children: React.ReactNode;
}): React.ReactElement {
  return (
    <div className={`${BLOCK}-photo${isLow ? ` ${BLOCK}-photo--low` : ''}`}>
      <img src={useBaseUrl(`/img/components/${name}.svg`)} alt="" />
      {children}
    </div>
  );
}

const levels = (
  <>
    <Surface level="thin">Thin</Surface>
    <Surface level="medium">Medium</Surface>
    <Surface level="thick">
      Thick
      <br />
      <span className={`${BLOCK}-subtle`}>Subtle text too</span>
    </Surface>
  </>
);

/** All three on a photo. */
export function ThreeSurfaces(): React.ReactElement {
  return (
    <Photo>
      <div className={`${BLOCK}-row`}>{levels}</div>
    </Photo>
  );
}

/** All three on the hardest backgrounds there are. */
export function HardBackgrounds(): React.ReactElement {
  return (
    <div className={`${BLOCK}-tests`}>
      {['white', 'black', 'stripes'].map((name) => (
        <div key={name} className={`${BLOCK}-row ${BLOCK}-row--${name}`}>
          {levels}
        </div>
      ))}
    </div>
  );
}
