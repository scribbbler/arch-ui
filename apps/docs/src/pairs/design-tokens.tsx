import React from 'react';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Stack } from '../../../../packages/components/src/Stack';
import { createTheme, LightTheme, ThemeProvider } from '../../../../packages/components/src/Theme';
import type { Pair } from '../components/Pairs';

const showUpload = (titleColor?: string) => () => (
  <Stack gap="spacing-component-medium">
    <Heading level={3} size="small" color={titleColor}>
      Your holiday photos
    </Heading>
    <Inline gap="spacing-component-small" wrap={false}>
      <ErrorIcon color="var(--color-icon-danger)" />
      <Paragraph size="small" color="color-text-danger">
        One photo is too large. Try a smaller one.
      </Paragraph>
    </Inline>
  </Stack>
);

const green = createTheme({
  name: 'Green',
  colorScheme: 'light',
  overrides: { 'color-action-primary': '#1b6b3a', 'color-accent-border': '#1b6b3a' },
});

/** In the mistake, one button has a value of its own, so the new brand color doesn't reach it. */
const showBrand = (isTyped: boolean) => () => (
  <ThemeProvider theme={green}>
    <Stack gap="spacing-component-large">
      <ProgressBar label="Your booking" value={60} />
      <Inline gap="spacing-component-small">
        <Button>Book now</Button>
        {isTyped ? (
          <ThemeProvider theme={LightTheme}>
            <Button>Add a seat</Button>
          </ThemeProvider>
        ) : (
          <Button>Add a seat</Button>
        )}
      </Inline>
    </Stack>
  </ThemeProvider>
);

export default [
  {
    isFull: true,
    do: { show: showUpload(), reason: 'Only the problem has the color for danger, and people see it at once.' },
    dont: {
      show: showUpload('color-text-danger'),
      reason: 'The title has the color for danger too, because red looks nice. Now everything seems wrong.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: { show: showBrand(false), reason: 'The brand color is green now. Everything that uses its name is green too.' },
    dont: { show: showBrand(true), reason: 'Somebody typed a color for “Add a seat”. It kept the old one.' },
  },
] satisfies Pair[];
