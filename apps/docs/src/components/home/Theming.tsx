import React, { useId, useState } from 'react';
import { DarkModeIcon } from '@superuikit/icons/DarkModeIcon';
import { LightModeIcon } from '@superuikit/icons/LightModeIcon';
import { Label } from '../../../../../packages/components/src/Label';
import { SegmentedControl, type SegmentedControlOption } from '../../../../../packages/components/src/SegmentedControl';
import { DarkTheme, LightTheme, ThemeProvider } from '../../../../../packages/components/src/Theme';
import ExampleScreen from './ExampleScreen';
import LinkButton from './LinkButton';
import SectionTitle from './SectionTitle';

const ACCENTS = ['black', 'blue', 'purple', 'magenta', 'teal', 'green'].map((accent) => ({
  id: accent,
  label: accent[0].toUpperCase() + accent.slice(1),
  isLabelHidden: true,
  artwork: <span data-accent={accent} className="home__swatch" />,
}));
const MODES = [
  { id: 'light', label: 'Light', artwork: <LightModeIcon size={20} /> },
  { id: 'dark', label: 'Dark', artwork: <DarkModeIcon size={20} /> },
];
const DENSITIES = [
  { id: 'comfortable', label: 'Normal' },
  { id: 'compact', label: 'Compact' },
];

function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SegmentedControlOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="home__choice">
      <Label as="p">
        <span id={id}>{label}</span>
      </Label>
      <SegmentedControl aria-labelledby={id} options={options} activeId={value} onChange={onChange} fullWidth />
    </div>
  );
}

/** Three choices. The whole section follows them, and so does the screen in it. */
export default function Theming(): React.ReactElement {
  const [accent, setAccent] = useState('blue');
  const [mode, setMode] = useState('light');
  const [density, setDensity] = useState('comfortable');
  return (
    <ThemeProvider
      theme={mode === 'dark' ? DarkTheme : LightTheme}
      accent={accent}
      density={density === 'compact' ? 'compact' : 'comfortable'}
    >
      <section className="home__theming" aria-labelledby="home-theming">
        <div className="home__inner">
          <SectionTitle
            id="home-theming"
            title="Make it yours"
            text="Choose a color, light or dark, and more or less space. This whole part of the page changes with you."
          />
          <div className="home__theming-inner">
            <div className="home__controls">
              <Choice label="Color" options={ACCENTS} value={accent} onChange={setAccent} />
              <Choice label="Light or dark" options={MODES} value={mode} onChange={setMode} />
              <Choice label="Space" options={DENSITIES} value={density} onChange={setDensity} />
              <LinkButton to="/get-started/make-it-yours" size="large">
                Theming guide
              </LinkButton>
            </div>
            <div className="home__themed">
              <ExampleScreen />
            </div>
          </div>
        </div>
      </section>
    </ThemeProvider>
  );
}
