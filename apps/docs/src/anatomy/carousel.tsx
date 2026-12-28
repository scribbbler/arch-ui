import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Card, CardBody, CardHeader } from '../../../../packages/components/src/Card';
import { Carousel } from '../../../../packages/components/src/Carousel';
import { Heading } from '../../../../packages/components/src/Heading';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <Carousel
          label="Projects"
          header={
            <Heading level={3} size="small">
              Your projects
            </Heading>
          }
        >
          {['Website', 'Budget', 'Travel', 'Hiring', 'Report'].map((name) => (
            <Card key={name}>
              <CardHeader>{name}</CardHeader>
              <CardBody>Active</CardBody>
            </Card>
          ))}
        </Carousel>
      </Box>
    ),
    parts: [
      {
        name: 'Heading',
        need: 'optional',
        use: 'Names the row.',
        find: '.superui-carousel__heading',
        side: 'start',
      },
      {
        name: 'Count',
        need: 'optional',
        use: 'Says which items people see. It goes away when they all fit.',
        find: '.superui-carousel__count',
        side: 'top',
        narrowSide: 'start',
      },
      {
        name: 'Arrow buttons',
        need: 'optional',
        use: 'Go to the items before and after. They go away when all items fit.',
        find: '.superui-carousel__controls .superui-button',
        side: 'end',
        isEvery: true,
      },
      {
        name: 'Item',
        need: 'required',
        use: 'One card or picture.',
        find: '.superui-carousel__item',
        side: 'start',
      },
    ],
  },
] satisfies AnatomyData;
