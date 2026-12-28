import React from 'react';
import { ThemeProvider, LightTheme } from '../../../../../packages/components/src/Theme';
import LinkButton from './LinkButton';
import { homeData } from './homeData';
import EnergyScreen from './EnergyScreen';
import SectionTitle from './SectionTitle';

/** One large screen, with a name on every part it is made of. */
export default function Together(): React.ReactElement {
  return (
    <section className="home__section" aria-labelledby="home-together">
      <div className="home__inner">
        <SectionTitle
          id="home-together"
          title="Everything works together"
          text="Build a whole screen from ready-made parts. They share the same colors, text sizes and spacing, so they match."
        >
          <LinkButton to="/components" size="large" kind="secondary">
            See all {homeData.components} components
          </LinkButton>
        </SectionTitle>
        <div className="home__together" aria-hidden="true" {...{ inert: '' }}>
          <ThemeProvider theme={LightTheme} accent="black">
            <EnergyScreen />
          </ThemeProvider>
        </div>
      </div>
    </section>
  );
}
