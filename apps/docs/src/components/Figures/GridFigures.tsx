import React from 'react';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import type { FigureData } from '../Anatomy/types';
import Figure, { Panel } from './Figure';

const list = (count: number) => Array.from({ length: count }, (_, index) => index);

/** A page with its margins, columns and gaps, each as an element, so a line can point at it. */
export const gridParts: FigureData = [
  {
    width: 'full',
    show: () => (
      <div className="docs-grid">
        <div className="docs-grid__margin" />
        {list(6).map((index) => (
          <React.Fragment key={index}>
            {index > 0 && <div className="docs-grid__gap" />}
            <div className="docs-grid__column" />
          </React.Fragment>
        ))}
        <div className="docs-grid__margin" />
      </div>
    ),
    parts: [
      { name: 'Margin', use: 'The space on both sides of the page.', find: '.docs-grid__margin', side: 'bottom' },
      {
        name: 'Column',
        use: 'Holds the content. It gets wider with the screen.',
        find: '.docs-grid__column:nth-child(4)',
        side: 'top',
      },
      {
        name: 'Gap',
        use: 'The space between two columns. It is larger on a laptop.',
        find: '.docs-grid__gap:nth-child(9)',
        side: 'bottom',
      },
    ],
  },
];

const SCREENS = [
  { name: 'Phone', size: 'phone', columns: 4 },
  { name: 'Tablet', size: 'tablet', columns: 6 },
  { name: 'Laptop', size: 'laptop', columns: 12 },
] as const;

/** The same grid on three screens, all drawn at the same scale, with the real gaps and margins. */
export function GridSizes(): React.ReactElement {
  return (
    <Figure label="A phone with 4 columns, a tablet with 6 and a laptop with 12. The gaps and margins grow too.">
      <div className="docs-figure__row docs-figure__row--end">
        {SCREENS.map(({ name, size, columns }) => (
          <Panel key={size} name={name} detail={`${columns} columns`}>
            <div className={`docs-screen docs-screen--${size}`}>
              <Grid
                columns={columns}
                gap={size === 'laptop' ? 'spacing-layout-content-gap' : 'spacing-layout-page-gutter'}
              >
                {list(columns).map((index) => (
                  <div key={index} className="docs-screen__column" />
                ))}
              </Grid>
            </div>
          </Panel>
        ))}
      </div>
    </Figure>
  );
}

const SPANS = [
  [{ span: 12, words: '12 columns' }],
  [
    { span: 8, words: '8 columns' },
    { span: 4, words: '4 columns' },
  ],
  [{ skip: 3, span: 6, words: '3 empty, then 6' }],
];

/** Content that takes several columns, and content that leaves some empty. */
export function GridSpans(): React.ReactElement {
  return (
    <Figure label="Content on a grid of 12 columns: one block takes all 12, one takes 8 beside one of 4, and one leaves 3 empty and takes 6.">
      <div className="docs-spans">
        <Grid className="docs-spans__columns" columns={12} gap="spacing-component-small">
          {list(12).map((index) => (
            <div key={index} />
          ))}
        </Grid>
        {SPANS.map((row, index) => (
          <Grid key={index} columns={12} gap="spacing-component-small">
            {row.map(({ words, ...place }) => (
              <GridItem key={words} className="docs-spans__block" {...place}>
                {words}
              </GridItem>
            ))}
          </Grid>
        ))}
      </div>
    </Figure>
  );
}

/** A page that fills a wide screen, and one that stops at 1280px. */
export function GridWidths(): React.ReactElement {
  return (
    <Figure label="Two wide screens. In the first the columns fill the whole screen. In the second they stop at 1280 pixels and sit in the middle.">
      <div className="docs-figure__row">
        {['Fluid', 'Fixed'].map((name) => (
          <Panel key={name} name={name} detail={name === 'Fluid' ? 'Fills the screen' : 'Stops at one width'}>
            <div className="docs-screen docs-screen--wide">
              <div className={`docs-screen__page docs-screen__page--${name.toLowerCase()}`}>
                <Grid columns={12} gap="spacing-layout-content-gap">
                  {list(12).map((index) => (
                    <div key={index} className="docs-screen__column" />
                  ))}
                </Grid>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </Figure>
  );
}
