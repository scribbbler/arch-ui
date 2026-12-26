import React, { useId, useState } from 'react';
import { DarkModeIcon } from '@superuikit/icons/DarkModeIcon';
import { LightModeIcon } from '@superuikit/icons/LightModeIcon';
import { Box } from '../../../../../packages/components/src/Box';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SegmentedControl, type SegmentedControlOption } from '../../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../../packages/components/src/Stack';
import { DarkTheme, LightTheme, ThemeProvider } from '../../../../../packages/components/src/Theme';
import ExampleScreen from './ExampleScreen';
import LinkButton from './LinkButton';
import SiteLink from './SiteLink';

const ACCENTS = ['black', 'blue', 'purple', 'magenta', 'teal', 'green'];
const ACCENT_OPTIONS = ACCENTS.map((accent) => ({
  id: accent,
  label: accent[0].toUpperCase() + accent.slice(1),
  isLabelHidden: true,
  artwork: (
    <Box
      as="span"
      data-accent={accent}
      className="docs-home__swatch"
      background="color-accent-fill"
      radius="radius-component-full"
    />
  ),
}));
const MODES = [
  { id: 'light', label: 'Light', artwork: <LightModeIcon size={20} /> },
  { id: 'dark', label: 'Dark', artwork: <DarkModeIcon size={20} /> },
];
const DENSITIES = [
  { id: 'comfortable', label: 'Normal' },
  { id: 'compact', label: 'Compact' },
];

/** One choice, with its name above it. */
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
    <Stack gap="spacing-component-sm">
      <Label as="p" size="small" id={id}>
        {label}
      </Label>
      <SegmentedControl
        aria-labelledby={id}
        options={options}
        activeId={value}
        onChange={onChange}
        size="compact"
        fullWidth
      />
    </Stack>
  );
}

/** Three choices, and one screen that follows them. It is the only made-up example on the homepage. */
export default function Configurator(): React.ReactElement {
  const [accent, setAccent] = useState('blue');
  const [mode, setMode] = useState('light');
  const [density, setDensity] = useState('comfortable');
  return (
    <Box
      background="color-background-subtle"
      radius="radius-component-lg"
      padding={{ base: 'spacing-component-sm', small: 'spacing-component-lg', large: 'spacing-32' }}
    >
      <Stack gap="spacing-32">
        <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-32" align="center">
          <GridItem span={{ base: 1, xlarge: 4 }}>
            <Stack gap="spacing-component-xl">
              <Stack gap="spacing-component-xs">
                <Heading level={2} size="medium">
                  Theming
                </Heading>
                <Paragraph>Make three choices. The whole screen follows.</Paragraph>
              </Stack>
              <Choice label="Accent" options={ACCENT_OPTIONS} value={accent} onChange={setAccent} />
              <Choice label="Mode" options={MODES} value={mode} onChange={setMode} />
              <Choice label="Density" options={DENSITIES} value={density} onChange={setDensity} />
              <div>
                <SiteLink to="/get-started/make-it-yours">Theming guide</SiteLink>
              </div>
            </Stack>
          </GridItem>
          <GridItem span={{ base: 1, xlarge: 8 }}>
            <ThemeProvider
              theme={mode === 'dark' ? DarkTheme : LightTheme}
              accent={accent}
              density={density === 'compact' ? 'compact' : 'comfortable'}
            >
              <ExampleScreen />
            </ThemeProvider>
          </GridItem>
        </Grid>
        <Inline justify="center">
          <LinkButton to="/examples">
            See full examples
          </LinkButton>
        </Inline>
      </Stack>
    </Box>
  );
}
