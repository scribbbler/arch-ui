/* The live examples on the page of System banner. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { SystemBanner, type SystemBannerProps } from '../../../../packages/components/src/SystemBanner';
import { nothing } from '../components/Anatomy/types';
import ExamplePicture from '../components/ExamplePicture';

export const Slow = () => (
  <SystemBanner variant="warning" icon href="#types" onClose={nothing}>
    Uploads are slow right now. See the status.
  </SystemBanner>
);

/* In the table of types. A real banner would be read aloud. */
const inTable = (label: string, variant: SystemBannerProps['variant'], words: string) => () => (
  <ExamplePicture label={label}>
    <SystemBanner variant={variant} icon>
      {words}
    </SystemBanner>
  </ExamplePicture>
);

export const Info = inTable('An info banner', 'info', 'New hours in June');
export const Success = inTable('A success banner', 'success', 'Uploads work again');
export const Warning = inTable('A warning banner', 'warning', 'Uploads are slow');
export const Failure = inTable('An error banner', 'error', 'Uploads don’t work');

export const Strong = () => (
  <SystemBanner variant="error" emphasis="strong" icon actionLabel="See status" onAction={nothing}>
    Uploads don’t work right now.
  </SystemBanner>
);

export const TwoActions = () => (
  <SystemBanner
    icon
    actionLabel="Update now"
    onAction={nothing}
    secondaryActionLabel="Later"
    onSecondaryAction={nothing}
  >
    A new version is ready.
  </SystemBanner>
);

export const WorksAgain = () => (
  <SystemBanner variant="success" icon onClose={nothing}>
    Uploads work again.
  </SystemBanner>
);

const MOMENTS = [
  <SystemBanner key="broken" variant="error" emphasis="strong" icon actionLabel="See status" onAction={nothing}>
    Uploads don’t work right now.
  </SystemBanner>,
  <SystemBanner key="solved" variant="success" icon>
    Uploads work again.
  </SystemBanner>,
  null,
];
const NEXT = ['Solve the problem', 'Show the next day', 'Start again'];

/** The top of an app on a bad day, and after it. */
export function BadDay({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [moment, setMoment] = useState(0);
  return (
    <Stack gap="spacing-component-large">
      <Box border="color-border-default">
        <Stack gap="spacing-component-medium">
          {MOMENTS[moment]}
          <Box paddingX="spacing-component-large" paddingY="spacing-component-medium" background="color-background-subtle">
            <Inline justify="space-between">
              <Label>Photo library</Label>
              {!isNarrow && <Paragraph size="small">Photos, albums, shared</Paragraph>}
            </Inline>
          </Box>
          <Box padding="spacing-component-large">
            <Stack gap="spacing-component-small">
              <Label size="small">A weekend at the lake</Label>
              <Paragraph size="small" color="color-text-subtle">
                12 photos
              </Paragraph>
            </Stack>
          </Box>
        </Stack>
      </Box>
      <Inline>
        <Button kind="secondary" size="small" onClick={() => setMoment((moment + 1) % MOMENTS.length)}>
          {NEXT[moment]}
        </Button>
      </Inline>
    </Stack>
  );
}
