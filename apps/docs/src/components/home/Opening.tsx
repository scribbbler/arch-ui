import React from 'react';
import { Display } from '../../../../../packages/components/src/Display';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { DarkTheme, LightTheme, ThemeProvider } from '../../../../../packages/components/src/Theme';
import LinkButton from './LinkButton';
import { products } from './products';

const COLUMNS = [['music'], ['report'], ['bank', 'files'], ['chat', 'alerts']];

function Screen({ id }: { id: string }) {
  const { content, isDark } = products[id];
  return (
    <ThemeProvider theme={isDark ? DarkTheme : LightTheme} accent="blue">
      <div className={`home__screen home__screen--${id}`}>{content}</div>
    </ThemeProvider>
  );
}

/** What it is, and right under it what you can make with it. */
export default function Opening(): React.ReactElement {
  return (
    <section className="home__opening" aria-labelledby="home-title">
      <div className="home__inner">
        <Display as="h1" className="home__title">
          <span id="home-title">
            <span>A design system </span>
            <span>for websites and apps</span>
          </span>
        </Display>
        <div className="home__intro">
          <Paragraph className="home__lead">
            Super UI gives you the buttons, forms, colors and icons, made to fit together. It’s free and open source.
          </Paragraph>
          <div className="home__actions">
            <LinkButton to="/get-started/welcome" size="large">
              Get started
            </LinkButton>
            <LinkButton to="/components" size="large" kind="secondary">
              Components
            </LinkButton>
          </div>
        </div>
        {/* Only a picture: nobody can click or read it, so it is hidden from the keyboard and screen readers. */}
        <div className="home__stage" aria-hidden="true" {...{ inert: '' }}>
          {COLUMNS.map((ids) => (
            <div key={ids[0]} className="home__stack">
              {ids.map((id) => (
                <Screen key={id} id={id} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
