/* The live examples on the page of Spacing. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Example } from '../components/Figures/Figure';
import { Field } from './form-field';

/** Two groups that only space keeps apart. */
export function Meetings(): React.ReactElement {
  return (
    <Example>
      <Stack gap="spacing-layout-content-gap">
        <Stack gap="spacing-component-xsmall">
          <Heading level={4} size="xsmall">
            Project review
          </Heading>
          <Paragraph>Tuesday, in the small room</Paragraph>
        </Stack>
        <Stack gap="spacing-component-xsmall">
          <Heading level={4} size="xsmall">
            Team meeting
          </Heading>
          <Paragraph>Friday, on a video call</Paragraph>
        </Stack>
      </Stack>
    </Example>
  );
}

/** The same form in both densities. */
export function Densities(): React.ReactElement {
  return (
    <Example>
      <Box isContainer>
        <Grid columns={{ base: 1, small: 2 }} gap="spacing-layout-section-gap">
          {(['comfortable', 'compact'] as const).map((density) => (
            <div key={density} data-density={density}>
              <Stack gap="spacing-component-large">
                <Field label={density === 'compact' ? 'Compact' : 'Comfortable'}>
                  <Input defaultValue="Website" />
                </Field>
                <Inline gap="spacing-component-small">
                  <Button>Save changes</Button>
                  <Button kind="secondary">Cancel</Button>
                </Inline>
              </Stack>
            </div>
          ))}
        </Grid>
      </Box>
    </Example>
  );
}
