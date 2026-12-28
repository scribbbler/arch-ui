/* The live examples on the page of Stack and inline. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { Thing } from './grid';

export function Steps(): React.ReactElement {
  return (
    <Stack gap="spacing-component-small">
      <Thing>Choose a plan</Thing>
      <Thing>Invite your team</Thing>
      <Thing>Start a project</Thing>
    </Stack>
  );
}

export function StackedTags(): React.ReactElement {
  return (
    <Stack gap="spacing-component-small" align="start">
      <Tag>Design</Tag>
      <Tag>Urgent</Tag>
    </Stack>
  );
}

export function InlineTags(): React.ReactElement {
  return (
    <Inline gap="spacing-component-small">
      <Tag>Design</Tag>
      <Tag>Urgent</Tag>
      <Tag>This week</Tag>
      <Tag>Shared with me</Tag>
    </Inline>
  );
}

export function ThreeFolders(): React.ReactElement {
  return (
    <Stack
      direction={{ base: 'column', medium: 'row' }}
      gap={{ base: 'spacing-component-small', medium: 'spacing-layout-content-gap' }}
    >
      <Thing>Photos</Thing>
      <Thing>Videos</Thing>
      <Thing>Music</Thing>
    </Stack>
  );
}

/** An invitation. The words stay close to each other, and the buttons stand apart. */
export function Invitation({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  return (
    <Box isContainer>
      <Stack
        direction={isNarrow ? 'column' : { base: 'column', medium: 'row' }}
        gap="spacing-layout-content-gap"
        justify="space-between"
        align={isNarrow ? 'stretch' : { base: 'stretch', medium: 'center' }}
      >
        <Stack gap="spacing-component-xsmall">
          <Label size="large">Summer party</Label>
          <Paragraph>Friday at 6 PM, in the garden</Paragraph>
          <Paragraph size="small" color="color-text-subtle">
            From Ana Souza
          </Paragraph>
        </Stack>
        <Inline gap="spacing-component-small">
          <Button>{isNarrow ? 'I’m coming' : 'I’ll be there'}</Button>
          <Button kind="secondary">{isNarrow ? 'I can’t' : 'I can’t come'}</Button>
        </Inline>
      </Stack>
    </Box>
  );
}
