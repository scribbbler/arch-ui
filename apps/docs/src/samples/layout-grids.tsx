/* The live examples on the page of Layout grids. */
import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
import { Grid, GridItem } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

const TASKS = [
  ['Collect photos', 'Mei, by May 2'],
  ['Write the texts', 'Omar, by May 6'],
  ['Test on a phone', 'Ada, by May 9'],
];

/** The one on top: a project page on six columns. In a narrow place, everything is below each other. */
export function ProjectPage(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 4, medium: 6 }} gap="spacing-component-large">
        <GridItem span={{ base: 'full', medium: 4 }}>
          <Stack gap="spacing-component-small">
            <Heading level={2} size="small">
              New website
            </Heading>
            <Paragraph>We start with the pages that people visit most, and move the others in June.</Paragraph>
          </Stack>
        </GridItem>
        <GridItem span={{ base: 'full', medium: 2 }}>
          <Card>
            <CardHeader>Goes live</CardHeader>
            <CardBody>May 12, 9 AM</CardBody>
          </Card>
        </GridItem>
        {TASKS.map(([task, detail]) => (
          <GridItem key={task} span={{ base: 'full', medium: 2 }}>
            <Card>
              <CardHeader>{task}</CardHeader>
              <CardBody>{detail}</CardBody>
            </Card>
          </GridItem>
        ))}
      </Grid>
    </Box>
  );
}
