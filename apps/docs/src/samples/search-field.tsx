/* The live examples on the page of Search field. A test loads some for the pairs, so this file can't use `Samples`. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SearchField } from '../../../../packages/components/src/SearchField';
import { Stack } from '../../../../packages/components/src/Stack';

const files = ['Budget', 'Meeting notes', 'Office map', 'Team photo', 'Yearly report'];

/** Names below each other, such as results. */
export function Names({ names }: { names: string[] }): React.ReactElement {
  return (
    <List>
      {names.map((name) => (
        <ListItem key={name}>
          <ListItemLabel>{name}</ListItemLabel>
        </ListItem>
      ))}
    </List>
  );
}

/** A search that works. The list gets shorter with every letter, and a line says how many files there are. */
export function FileSearch({ label = 'Search files' }: { label?: string }): React.ReactElement {
  const [text, setText] = useState('');
  const found = files.filter((name) => name.toLowerCase().includes(text.trim().toLowerCase()));
  return (
    <Stack gap="spacing-component-medium">
      <SearchField aria-label={label} value={text} onChange={(event) => setText(event.target.value)} />
      <div role="status">
        <Paragraph size="small">
          {found.length === 0 ? `No file called ${text.trim()}.` : found.length === 1 ? '1 file' : `${found.length} files`}
        </Paragraph>
      </div>
      {found.length > 0 && <Names names={found} />}
    </Stack>
  );
}

export function SlowSearch(): React.ReactElement {
  return <SearchField aria-label="Search help pages" isLandmark={false} defaultValue="Password" loading />;
}

/** For `NamedSamples`. */
export const searchStates = [
  { name: 'Empty', sample: <SearchField aria-label="Search songs" isLandmark={false} /> },
  { name: 'Filled', sample: <SearchField aria-label="Search songs" isLandmark={false} defaultValue="Rain" /> },
  { name: 'Read-only', sample: <SearchField aria-label="Search songs" isLandmark={false} defaultValue="Rain" readOnly /> },
  { name: 'Disabled', sample: <SearchField aria-label="Search songs" isLandmark={false} disabled /> },
];

/** On a phone, the search goes from edge to edge, below the title. */
export function NarrowSearch(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-medium">
        <Heading level={4} size="xsmall">
          Files
        </Heading>
        <FileSearch label="Search files on a phone" />
      </Stack>
    </Box>
  );
}

/** On a wide screen, the title and the search share a row. */
export function WideSearch(): React.ReactElement {
  return (
    <Box isContainer>
      <Stack gap="spacing-component-medium">
        <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-medium" align="center">
          <Heading level={4} size="xsmall">
            Files
          </Heading>
          <SearchField aria-label="Search files on a wide screen" isLandmark={false} />
        </Grid>
        <Names names={files} />
      </Stack>
    </Box>
  );
}
