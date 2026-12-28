import React from 'react';
import Link from '@docusaurus/Link';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { Display } from '../../../../../packages/components/src/Display';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';

const LINKS = [
  {
    name: 'Welcome',
    text: 'What Super UI is, and what you can do with it',
    to: '/get-started/welcome',
  },
  {
    name: 'Installation',
    text: 'Put it in your project, step by step',
    to: '/get-started/set-it-up',
  },
  {
    name: 'Component status',
    text: 'What works today, and what may still change',
    to: '/get-started/how-ready',
  },
  {
    name: 'FAQs',
    text: 'Short answers to what people ask first',
    to: '/get-started/questions',
  },
];

/** Where to go from here. */
export default function Start(): React.ReactElement {
  return (
    <section className="home__section" aria-labelledby="home-start">
      <div className="home__inner home__start">
        <div>
          <Display as="h2" className="home__heading">
            <span id="home-start">Get started</span>
          </Display>
          <Paragraph color="color-text-subtle" className="home__npm">
            Super UI isn’t on npm yet. Until then, use a copy of the project.
          </Paragraph>
        </div>
        <ul className="home__links">
          {LINKS.map(({ name, text, to }) => (
            <li key={to}>
              <Link to={to} className="home__link">
                <span>
                  {name} <span className="home__link-text">{text}</span>
                </span>
                <ArrowForwardIcon rtl aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
