import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import { BrushIcon } from '@superuikit/icons/BrushIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Tag } from '../../../../packages/components/src/Tag';
import SiteFile from '../components/SiteFile';
import SiteFooter from '../components/SiteFooter';
import SmallPicture from '../components/SmallPicture';
import { controls } from '../components/pictures/controls';
import './index.css';

const COLORS = ['color-accent-fill', 'color-feedback-info-strong', 'color-feedback-success-strong', 'color-feedback-warning-strong'];

const CARDS = [
  {
    title: 'Get started',
    to: '/get-started/welcome',
    text: 'See what’s here, try it on your computer, and choose your color. You can’t install it yet.',
    picture: (
      <Button startEnhancer={<BrushIcon />}>Your first button</Button>
    ),
  },
  {
    title: 'Foundations',
    to: '/foundations/color',
    text: 'Color, type, space and movement: the choices every part shares.',
    picture: (
      <Inline gap="spacing-component-md">
        {COLORS.map((color) => (
          <Box key={color} className="docs-home__swatch" background={color} radius="radius-component-full" />
        ))}
      </Inline>
    ),
  },
  {
    title: 'Components',
    to: '/components',
    text: 'What each part is for, and when to pick another one.',
    picture: (
      <div className="docs-home__parts">
        {controls['segmented-control'].show()}
        <Inline gap="spacing-component-md">
          <Tag variant="success">In stock</Tag>
          {controls['star-rating'].show()}
        </Inline>
      </div>
    ),
  },
  {
    title: 'Patterns',
    to: '/patterns/forms',
    text: 'How the parts work together when people fill in a form, wait, or get stuck.',
    picture: controls['form-field'].show(),
  },
];

const TASKS = [
  { need: 'Let people do something', part: 'Button', to: '/components/button' },
  { need: 'Ask for something', part: 'Form field', to: '/components/form-field' },
  { need: 'Say what happened', part: 'Alert', to: '/components/alert' },
  { need: 'Show that it takes a moment', part: 'Progress bar', to: '/components/progress-bar' },
  { need: 'Ask before going on', part: 'Dialog', to: '/components/dialog' },
  { need: 'Show a lot at once', part: 'Table', to: '/components/table' },
];

export default function Home(): React.ReactElement {
  const start = useBaseUrl('/get-started/welcome');
  const all = useBaseUrl('/components');
  return (
    <Layout description="Buttons, forms, menus and the other parts an app needs. Free to use, and explained in plain words.">
      <main className="docs-home">
        <header className="docs-home__intro">
          <h1 className="docs-home__title">Super UI</h1>
          <p className="docs-home__text">
            Buttons, forms, menus and the other parts an app needs. Free to use, and explained in plain words.
          </p>
          <div className="docs-home__actions">
            <Button as="a" href={start}>
              Get started
            </Button>
            <Button as="a" kind="secondary" href={all}>
              See all components
            </Button>
          </div>
          <p className="docs-home__note">You can’t install it yet, but you can look around and try everything. Each page tells you how ready it is.</p>
        </header>

        <ul className="docs-home__cards">
          {CARDS.map(({ title, to, text, picture }) => (
            <li key={title} className="docs-card">
              <SmallPicture>{picture}</SmallPicture>
              <div className="docs-card__text">
                <h2 className="docs-card__title">
                  <Link to={to} className="docs-card__link">
                    {title}
                  </Link>
                </h2>
                <p className="docs-card__description">{text}</p>
              </div>
            </li>
          ))}
        </ul>

        <section aria-labelledby="tasks">
          <h2 id="tasks">What do you want to do?</h2>
          <ul className="docs-home__tasks">
            {TASKS.map(({ need, part, to }) => (
              <li key={part}>
                {need}: <Link to={to}>{part}</Link>
              </li>
            ))}
          </ul>
          <p>
            Not sure? <Link to="/components/which-one-do-i-need">Which one do I need?</Link>
          </p>
        </section>

        <section aria-label="For AI agents" className="docs-home__agents">
          <p>
            <strong>Working with an AI agent?</strong> Give it our{' '}
            <SiteFile to="/llms.txt">text guide</SiteFile>. It lists every part and how to use it.
          </p>
        </section>

        <SiteFooter />
      </main>
    </Layout>
  );
}
