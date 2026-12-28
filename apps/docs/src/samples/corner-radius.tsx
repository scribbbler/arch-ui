/* The live examples on the page of Corner radius. */
import React from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { ThemeProvider, LightTheme, createTheme } from '../../../../packages/components/src/Theme';
import { Example } from '../components/Figures/Figure';
import { Boxes, Sample } from '../components/Samples';

const CORNERS = [
  { name: 'Small', radius: 'radius-component-small' },
  { name: 'Medium', radius: 'radius-component-medium' },
  { name: 'Large', radius: 'radius-component-large' },
  { name: 'Full', radius: 'radius-component-full' },
];

/** The one on top: the four corners, each with its name. */
export function Corners(): React.ReactElement {
  return (
    <Sample>
      <Boxes items={CORNERS} />
    </Sample>
  );
}

const square = createTheme({
  name: 'Square',
  colorScheme: 'light',
  overrides: { 'radius-component-small': '0px', 'radius-component-medium': '0px', 'radius-component-large': '0px' },
});

const Row = (): React.ReactElement => (
  <Inline gap="spacing-component-medium">
    <Button>Add to calendar</Button>
    <Tag>Weekly</Tag>
    <Avatar name="Mei Tanaka" />
  </Inline>
);

/** Our corners, and a theme without them. */
export function RoundAndSquare(): React.ReactElement {
  return (
    <ThemeProvider theme={LightTheme}>
      <Example>
        <Stack gap="spacing-component-large">
          <Row />
          <ThemeProvider theme={square}>
            <Row />
          </ThemeProvider>
        </Stack>
      </Example>
    </ThemeProvider>
  );
}
