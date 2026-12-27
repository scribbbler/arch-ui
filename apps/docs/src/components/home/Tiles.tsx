import React from 'react';
import Link from '@docusaurus/Link';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { homeData } from './homeData';
import {
  AccessibilityPicture,
  ColorPicture,
  ComponentsPicture,
  ExamplesPicture,
  IconsPicture,
  PatternsPicture,
  TokensPicture,
  TypographyPicture,
} from './pictures';
import SectionTitle from './SectionTitle';

const TILES = [
  {
    id: 'components',
    name: 'Components',
    to: '/components',
    text: 'Buttons, menus, calendars and more',
    Picture: ComponentsPicture,
  },
  {
    id: 'color',
    name: 'Color',
    to: '/foundations/color',
    text: 'For light and dark mode',
    Picture: ColorPicture,
  },
  {
    id: 'typography',
    name: 'Typography',
    to: '/foundations/typography',
    text: 'Text styles from large to small',
    Picture: TypographyPicture,
  },
  {
    id: 'icons',
    name: 'Icons',
    to: '/foundations/icons',
    text: `${homeData.icons.toLocaleString('en')} to choose from`,
    Picture: IconsPicture,
  },
  {
    id: 'tokens',
    name: 'Tokens',
    to: '/foundations/design-tokens',
    text: 'One name for every color and size',
    Picture: TokensPicture,
  },
  {
    id: 'accessibility',
    name: 'Accessibility',
    to: '/foundations/accessibility',
    text: 'Use it without a mouse',
    Picture: AccessibilityPicture,
  },
  {
    id: 'patterns',
    name: 'Patterns',
    to: '/patterns/forms',
    text: 'Good answers to common tasks',
    Picture: PatternsPicture,
  },
  {
    id: 'examples',
    name: 'Examples',
    to: '/examples',
    text: 'A website, a mobile app and a dashboard',
    Picture: ExamplesPicture,
  },
];

/** Eight topics. Each tile is one link, with a picture of what is behind it. */
export default function Tiles(): React.ReactElement {
  return (
    <section className="home__section" aria-labelledby="home-tiles">
      <div className="home__inner">
        <SectionTitle
          id="home-tiles"
          title="Find what you need"
          text="See each part, try it out, and read when to use it."
        />
        <ul className="home__tiles">
          {TILES.map(({ id, name, to, text, Picture }) => (
            <li key={id} className={`home__tile home__tile--${id}`}>
              <div className="home__tile-head">
                <div>
                  <Heading level={3} size="small">
                    <Link to={to} className="home__tile-link">
                      {name}
                    </Link>
                  </Heading>
                  <Paragraph>{text}</Paragraph>
                </div>
                <ArrowForwardIcon rtl size={24} aria-hidden="true" />
              </div>
              <div className="home__picture" aria-hidden="true" {...{ inert: '' }}>
                <Picture />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
