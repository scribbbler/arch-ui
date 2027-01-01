/* The live examples on the page of Star rating. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Divider } from '../../../../packages/components/src/Divider';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Rating, type RatingProps } from '../../../../packages/components/src/Rating';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

const state = (name: string, props: RatingProps) => ({ name, sample: <Rating aria-label={name} {...props} /> });

export function RatingStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        state('Empty', { defaultValue: 0 }),
        state('Chosen', { defaultValue: 3 }),
        state('Read-only', { value: 3, readOnly: true }),
        state('Disabled', { value: 3, disabled: true }),
      ]}
    />
  );
}

const REVIEWS = [
  { name: 'Samira', stars: 5, words: 'Quiet rooms and a great breakfast.' },
  { name: 'Jonas', stars: 4, words: 'Lovely garden. The stairs are steep.' },
];

function Reviews(): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      <Inline justify="space-between" gap="spacing-component-small">
        <Label>Guest house by the river</Label>
        <Rating isCompact value={4.6} reviewCount={212} />
      </Inline>
      {REVIEWS.map(({ name, stars, words }) => (
        <React.Fragment key={name}>
          <Divider />
          <Stack gap="spacing-component-xsmall">
            <Inline justify="space-between" gap="spacing-component-small">
              <Label size="small">{name}</Label>
              <Rating readOnly size="small" aria-label={`Stars from ${name}`} value={stars} />
            </Inline>
            <Paragraph size="small">{words}</Paragraph>
          </Stack>
        </React.Fragment>
      ))}
    </Stack>
  );
}

const thank = (stars: number): string => {
  if (!stars) return 'One press is enough.';
  if (stars < 3) return 'Sorry to hear that.';
  return stars === 3 ? 'Thanks for telling us.' : 'Thanks, glad you liked it.';
};

function Question(): React.ReactElement {
  const [stars, setStars] = useState(0);
  return (
    <Stack gap="spacing-component-small">
      <FormControl>
        <FormLabel>How was your stay?</FormLabel>
        <Rating size="large" value={stars} onChange={setStars} />
      </FormControl>
      <div role="status">
        <Paragraph size="small" color="color-text-subtle">
          {thank(stars)}
      </Paragraph>
      </div>
    </Stack>
  );
}

export const NarrowStay = () => (
  <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
    <Stack gap="spacing-component-xlarge">
      <Reviews />
      <Question />
    </Stack>
  </Box>
);

export const WideStay = () => (
  <Box isContainer>
    <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
      <Reviews />
      <Question />
    </Grid>
  </Box>
);
