/* The live examples on the page of Box. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';

export function Trial(): React.ReactElement {
  return (
    <Box padding="spacing-layout-content-gap" background="color-background-muted" radius="radius-component-medium">
      Your free trial ends on Friday. You can choose a plan until then.
    </Box>
  );
}

export function Growing(): React.ReactElement {
  return (
    <Box
      padding={{ base: 'spacing-component-small', medium: 'spacing-layout-content-gap', xlarge: 'spacing-layout-section-gap' }}
      background="color-background-muted"
      radius="radius-component-medium"
    >
      Make the window wider or narrower to see it change.
    </Box>
  );
}

export function Narrowed(): React.ReactElement {
  return (
    <Box
      maxWidth="size-container-small"
      padding="spacing-layout-content-gap"
      background="color-background-inverse"
      color="color-text-inverse"
      radius="radius-component-medium"
    >
      Your order is packed. We send it on Thursday, and you can pick it up on Friday.
    </Box>
  );
}

const FACTS = [
  ['Moving in', 'Sunday, 10 AM'],
  ['The key', 'With Ana, ground floor'],
  ['Parking', 'Behind the house'],
];

/** One quiet box around a few facts. */
export function Facts({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  return (
    <Box isContainer>
      <Box
        padding={isNarrow ? 'spacing-component-large' : { base: 'spacing-component-large', medium: 'spacing-layout-content-gap' }}
        background="color-background-muted"
        radius="radius-component-medium"
      >
        <Grid columns={isNarrow ? 1 : { base: 1, medium: 3 }} gap="spacing-component-large">
          {FACTS.map(([name, value]) => (
            <div key={name}>
              <Label size="small">{name}</Label>
              <Paragraph>{value}</Paragraph>
            </div>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
