import React, { useState } from 'react';
import { Alert } from '../../../../../packages/components/src/Alert';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Checkbox } from '../../../../../packages/components/src/Checkbox';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../../packages/components/src/ProgressBar';
import { ProgressSteps } from '../../../../../packages/components/src/ProgressSteps';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { Tag } from '../../../../../packages/components/src/Tag';
import { LightTheme, ThemeProvider } from '../../../../../packages/components/src/Theme';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import AccentPicker, { type HomeAccent } from './AccentPicker';
import HomeCard from './HomeCard';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';
import Pot from './Pot';

const DAYS = ['Thursday', 'Friday', 'Saturday'].map((day) => ({ id: day, label: day.slice(0, 3) }));
const TIMES = ['10:00', '14:00', '18:30'].map((label) => ({ id: label, label }));
const PRICE = 45;

const GLAZES = [
  { name: 'Oat white', note: 'Soft, with small dots', left: 80 },
  { name: 'River blue', note: 'Keep it thin near the foot', left: 45 },
  { name: 'Moss green', note: 'Best on dark clay', left: 10 },
];

const FIRING = ['Made', 'Dried', 'Fired', 'Ready'].map((label) => ({ label }));

function Booking() {
  const [day, setDay] = useState('Saturday');
  const [time, setTime] = useState('10:00');
  const [people, setPeople] = useState(2);
  const [isBooked, setIsBooked] = useState(false);
  const places = people === 1 ? '1 place' : `${people} places`;
  /* A change after booking starts a new one. */
  const change =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setIsBooked(false);
    };
  return (
    <HomeCard>
      <Stack gap="spacing-component-xl">
        <Box
          background="color-background-subtle"
          radius="radius-component-md"
          paddingX="spacing-component-xl"
          paddingY="spacing-component-lg"
        >
          <Grid columns={3} gap="spacing-component-lg">
            <Pot shape="mug" height={5} width={5} />
            <Pot shape="vase" height={9} width={7} />
            <Pot shape="bowl" height={6} width={9} />
          </Grid>
        </Box>
        <Stack gap="spacing-component-sm">
          <div>
            <Tag variant="primary">For beginners</Tag>
          </div>
          <Heading level={4} size="small">
            Throw your first bowl
          </Heading>
          <Paragraph color="color-text-subtle">Two hours at the wheel. We glaze and fire it for you.</Paragraph>
        </Stack>
        <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-lg">
          <Stack gap="spacing-component-sm">
            <Label as="p">Day</Label>
            <SegmentedControl aria-label="Day" options={DAYS} activeId={day} onChange={change(setDay)} fullWidth />
          </Stack>
          <Stack gap="spacing-component-sm">
            <Label as="p">Time</Label>
            <SegmentedControl aria-label="Time" options={TIMES} activeId={time} onChange={change(setTime)} fullWidth />
          </Stack>
        </Grid>
        <Inline gap="spacing-component-lg" justify="space-between">
          <Label as="p">People</Label>
          <Stepper aria-label="People" min={1} max={6} value={people} onChange={change(setPeople)} />
        </Inline>
        <Checkbox>Lend us aprons, for free</Checkbox>
        <Stack gap="spacing-component-sm">
          <Button size="large" fullWidth onClick={() => setIsBooked(true)}>
            Book {places}, ${people * PRICE}
          </Button>
          {isBooked && (
            <Alert
              variant="success"
              title={`${places} booked`}
              description={`See you on ${day} at ${time}. This is an example, so nothing is sent.`}
            />
          )}
        </Stack>
      </Stack>
    </HomeCard>
  );
}

/** One finished screen of a pottery studio, in the accent and density that people choose. */
export default function StudioScreen({
  accent,
  onAccent,
}: {
  accent: HomeAccent;
  onAccent: (accent: HomeAccent) => void;
}): React.ReactElement {
  const [isCompact, setIsCompact] = useState(false);
  return (
    <HomeSection
      id="theming"
      title="Theming"
      text="Choose one accent, and every component follows. Kiln Street is a made-up pottery studio, built with Super UI."
    >
      <Stack gap="spacing-component-xl">
        <Inline gap="spacing-component-xl" justify="space-between">
          <Box width={{ base: 'full', medium: 'size-384' }}>
            <AccentPicker label="Accent" accent={accent} onChange={onAccent} />
          </Box>
          <Toggle checked={isCompact} onChange={(event) => setIsCompact(event.target.checked)}>
            Compact
          </Toggle>
        </Inline>

        <ThemeProvider theme={LightTheme} density={isCompact ? 'compact' : 'comfortable'}>
          <Box
            background="color-background-subtle"
            radius="radius-component-lg"
            padding={{ base: 'spacing-component-lg', large: 'spacing-32' }}
          >
            <Stack gap="spacing-component-xl">
              <Inline gap="spacing-component-md" justify="space-between">
                <Heading level={3} size="medium">
                  Kiln Street
                </Heading>
                <Avatar name="Ada Clay" />
              </Inline>
              <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-layout-content-gap">
                <GridItem span={{ base: 1, xlarge: 7 }}>
                  <Booking />
                </GridItem>
                <GridItem span={{ base: 1, xlarge: 5 }}>
                  <Stack gap="spacing-layout-content-gap">
                    <HomeCard>
                      <Stack gap="spacing-component-xl">
                        <Stack gap="spacing-component-xs">
                          <Heading level={4} size="xsmall">
                            Your vase
                          </Heading>
                          <Paragraph color="color-text-subtle">In the kiln now. Ready on Friday.</Paragraph>
                        </Stack>
                        <ProgressSteps steps={FIRING} currentStep={2} />
                        <Toggle defaultChecked>Tell me when it’s ready</Toggle>
                      </Stack>
                    </HomeCard>
                    <HomeCard>
                      <Stack gap="spacing-component-xl">
                        <Heading level={4} size="xsmall">
                          Glaze shelf
                        </Heading>
                        {GLAZES.map(({ name, note, left }) => (
                          <Stack key={name} gap="spacing-component-sm">
                            <Inline gap="spacing-component-sm" justify="space-between">
                              <Label as="p">{name}</Label>
                              {left < 20 && <Tag variant="warning">Running low</Tag>}
                            </Inline>
                            <Paragraph size="small" color="color-text-subtle">
                              {note}
                            </Paragraph>
                            <ProgressBar label={`${name} left`} value={left} />
                          </Stack>
                        ))}
                      </Stack>
                    </HomeCard>
                  </Stack>
                </GridItem>
              </Grid>
            </Stack>
          </Box>
        </ThemeProvider>
        <div>
          <LinkButton to="/get-started/make-it-yours" kind="secondary">
            Theming guide
          </LinkButton>
        </div>
      </Stack>
    </HomeSection>
  );
}
