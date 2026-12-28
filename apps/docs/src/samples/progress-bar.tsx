/* The live examples on the page of Progress bar. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressBar, type ProgressBarProps } from '../../../../packages/components/src/ProgressBar';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

/** A bar with its name above it, and maybe a line below. */
export function NamedBar({ label, note, ...bar }: ProgressBarProps & { note?: string }): React.ReactElement {
  return (
    <Stack gap="spacing-component-small">
      <Label>{label}</Label>
      <ProgressBar label={label} {...bar} />
      {note && (
        <Paragraph size="small" color="color-text-subtle">
          {note}
        </Paragraph>
      )}
    </Stack>
  );
}

export const Photos = () => <NamedBar label="Uploading photos" value={65} note="8 of 12 photos" />;

export const Determinate = () => <ProgressBar label="Uploading a file" value={65} />;
export const Parts = () => <ProgressBar label="Your answers" steps={4} max={4} value={2} />;
export const Unknown = () => <ProgressBar label="Loading files" indeterminate />;

export const Savings = () => (
  <NamedBar label="A new bike" max={150} value={45} showLabel labels={{ value: (_, value) => `$${value} of $150 saved` }} />
);

export const Profile = () => <NamedBar label="Your profile" steps={4} max={4} value={2} showLabel />;

export const Storage = () => (
  <NamedBar label="Storage" value={92} tone="warning" showLabel labels={{ value: () => 'Almost full: 2 GB left' }} />
);

export const OnPhoto = () => <ProgressBar label="Uploading the photo" value={40} hasBackground />;

export function BarStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        { name: 'Active', sample: <ProgressBar label="Uploading photos" value={65} showLabel /> },
        { name: 'Paused', sample: <ProgressBar label="Uploading songs" value={65} status="paused" showLabel /> },
        { name: 'Done', sample: <ProgressBar label="Uploading videos" value={100} showLabel /> },
        {
          name: 'Failed',
          sample: (
            <ProgressBar
              label="Uploading files"
              value={65}
              status="failed"
              errorMessage="The connection was lost. Try again."
            />
          ),
        },
      ]}
    />
  );
}

const PHOTOS = 12;

/** People add one photo after the other, so nothing moves by itself. */
export function PhotoUpload({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [count, setCount] = useState(3);
  const isDone = count >= PHOTOS;
  return (
    <Box
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack gap="spacing-component-large">
        <Stack gap="spacing-component-small">
          <Label>Summer trip</Label>
          <ProgressBar label="Uploading photos to Summer trip" max={PHOTOS} value={count} />
          <div role="status">
            <Paragraph size="small" color="color-text-subtle">
              {isDone ? 'All 12 photos are in the album.' : `Uploading ${count} of ${PHOTOS} photos`}
            </Paragraph>
          </div>
        </Stack>
        <Inline gap="spacing-component-small">
          <Button
            size="small"
            kind="secondary"
            fullWidth={isNarrow}
            onClick={() => setCount(isDone ? 3 : count + 3)}
          >
            {isDone ? 'Start again' : 'Show the next moment'}
          </Button>
        </Inline>
      </Stack>
    </Box>
  );
}
