/* The live examples on the page of Design tokens. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { createTheme, ThemeProvider } from '../../../../packages/components/src/Theme';
import { Sample, Swatches } from '../components/Samples';

const NAMES = ['color-text-default', 'color-text-subtle', 'color-background-subtle', 'color-border-focus'];

/** The one on top: four names with their colors. */
export function FourNames(): React.ReactElement {
  return (
    <Sample>
      <Swatches colors={NAMES.map((token) => ({ name: token, token }))} />
    </Sample>
  );
}

const brown = createTheme({ name: 'Brown', colorScheme: 'light', overrides: { 'color-action-primary': '#8a3b12' } });

const Actions = (): React.ReactElement => (
  <Inline gap="spacing-component-medium">
    <Button>Publish</Button>
    <Button>Invite people</Button>
    <Tag>In review</Tag>
  </Inline>
);

/** The same buttons before and after one name got another color. */
export function OneChange(): React.ReactElement {
  return (
    <Sample>
      <Actions />
      <ThemeProvider theme={brown}>
        <Actions />
      </ThemeProvider>
    </Sample>
  );
}

const PARTS = [
  { part: 'color', says: 'What kind of value' },
  { part: 'text', says: 'What it is for' },
  { part: 'subtle', says: 'Which one of them' },
];

/** The three parts of one name, and what the name looks like. */
export function NameParts(): React.ReactElement {
  return (
    <Sample>
      <Inline gap="spacing-component-medium">
        {PARTS.map(({ part, says }) => (
          <Box key={part} border="color-border-default" radius="radius-component-medium" padding="spacing-component-medium">
            <Stack gap="spacing-component-xsmall">
              <Label size="large">{part}</Label>
              <Paragraph size="small">{says}</Paragraph>
            </Stack>
          </Box>
        ))}
      </Inline>
      <Paragraph color="color-text-subtle">This sentence has the color with that name.</Paragraph>
    </Sample>
  );
}
