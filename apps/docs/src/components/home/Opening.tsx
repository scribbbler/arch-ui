import React, { useState } from 'react';
import { ShuffleIcon } from '@superuikit/icons/ShuffleIcon';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Display } from '../../../../../packages/components/src/Display';
import { FormControl, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Slider } from '../../../../../packages/components/src/Slider';
import { Stack } from '../../../../../packages/components/src/Stack';
import AccentPicker, { ACCENTS, type HomeAccent } from './AccentPicker';
import HomeCard from './HomeCard';
import HomeSection from './HomeSection';
import LinkButton from './LinkButton';
import Pot from './Pot';
import type { PotShape, PotSize } from './pot-shape';

const SHAPES: { id: PotShape; label: string }[] = [
  { id: 'vase', label: 'Vase' },
  { id: 'bowl', label: 'Bowl' },
  { id: 'mug', label: 'Mug' },
];

/** Another one of the list, never the same. */
function pickOther<T>(list: readonly T[], current: T): T {
  const others = list.filter((item) => item !== current);
  return others[Math.floor(Math.random() * others.length)];
}

const pickSize = () => 1 + Math.floor(Math.random() * 10);

/** The title, next to a pot that people can shape with real components. */
export default function Opening({
  accent,
  onAccent,
}: {
  accent: HomeAccent;
  onAccent: (accent: HomeAccent) => void;
}): React.ReactElement {
  const [pot, setPot] = useState<PotSize>({ shape: 'vase', height: 9, width: 8 });
  const change = (next: Partial<PotSize>) => setPot((current) => ({ ...current, ...next }));

  const surprise = () => {
    const shapes = SHAPES.map(({ id }) => id);
    setPot(({ shape }) => ({ shape: pickOther(shapes, shape), height: pickSize(), width: pickSize() }));
    onAccent(pickOther(ACCENTS, accent));
  };

  return (
    <HomeSection id="home-title">
      <Grid columns={{ base: 1, xlarge: 2 }} gap={{ base: 'spacing-40', xlarge: 'spacing-64' }} align="center">
        <GridItem>
          <Stack gap="spacing-32">
            <Display as="h1" id="home-title" size="large" className="docs-home__title">
              Shape something good.
            </Display>
            <Box maxWidth="size-container-medium">
              <Paragraph size="large">
                Super UI is a free design system for websites and apps. Its components, colors and icons belong
                together.
              </Paragraph>
            </Box>
            <Inline gap="spacing-component-md">
              <LinkButton to="/get-started/welcome" size="large">
                Get started
              </LinkButton>
              <LinkButton to="/components" size="large" kind="secondary">
                Components
              </LinkButton>
            </Inline>
            <Paragraph size="small" color="color-text-subtle">
              You can’t install it yet. The components here are real, so try them.
            </Paragraph>
          </Stack>
        </GridItem>

        <GridItem>
          <Box
            background="color-background-subtle"
            radius="radius-component-lg"
            padding={{ base: 'spacing-component-sm', medium: 'spacing-component-lg' }}
          >
            <Stack gap="spacing-component-lg">
              <Box height="size-320" paddingY="spacing-component-md">
                <Pot {...pot} label={`A ${accent} ${pot.shape}`} />
              </Box>
              <HomeCard>
                <Stack gap="spacing-component-xl" role="group" aria-label="Shape a pot">
                  <SegmentedControl
                    aria-label="Shape"
                    size="compact"
                    options={SHAPES}
                    activeId={pot.shape}
                    onChange={(id) => change({ shape: id as PotShape })}
                    fullWidth
                  />
                  <Grid columns={2} gap="spacing-component-xl">
                    <FormControl>
                      <FormLabel>Height</FormLabel>
                      <Slider min={1} max={10} value={pot.height} onChange={(height) => change({ height })} />
                    </FormControl>
                    <FormControl>
                      <FormLabel>Width</FormLabel>
                      <Slider min={1} max={10} value={pot.width} onChange={(width) => change({ width })} />
                    </FormControl>
                  </Grid>
                  <AccentPicker label="Glaze" accent={accent} onChange={onAccent} />
                  <Button kind="secondary" fullWidth startEnhancer={<ShuffleIcon />} onClick={surprise}>
                    Surprise me
                  </Button>
                </Stack>
              </HomeCard>
            </Stack>
          </Box>
        </GridItem>
      </Grid>
    </HomeSection>
  );
}
