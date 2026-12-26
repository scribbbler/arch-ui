import React from 'react';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import type { AnatomyData } from '../Anatomy/types';
import Figure, { Panel } from './Figure';
import { readValues, type TokenValues } from './tokenValues';

/** Two real cards, with the space in and around them marked. */
export const spacingParts: AnatomyData = [
  {
    width: 'medium',
    show: () => (
      <Stack gap="spacing-component-md">
        {['Team meeting', 'Project review'].map((title) => (
          <Card key={title} padding="spacing-component-xl">
            <CardBody>
              <Stack className="docs-space__groups" gap="spacing-component-lg">
                <Stack className="docs-space__words" gap="spacing-component-sm">
                  <Heading level={3} size="xsmall">
                    {title}
                  </Heading>
                  <Paragraph>Friday, on a video call</Paragraph>
                </Stack>
                <Inline className="docs-space__buttons" gap="spacing-component-sm">
                  <Button size="compact">Join</Button>
                  <Button size="compact" kind="secondary">
                    Share
                  </Button>
                </Inline>
              </Stack>
            </CardBody>
          </Card>
        ))}
      </Stack>
    ),
    parts: [
      {
        name: 'Inside a card',
        detail: 'Extra large',
        use: 'Keeps the content away from the edge.',
        find: '.superui-card__body',
        area: 'start',
        side: 'start',
      },
      {
        name: 'Title and text',
        detail: 'Small',
        use: 'They belong together, so they sit close.',
        find: '.docs-space__words',
        area: 'gap',
        side: 'end',
      },
      {
        name: 'Two groups',
        detail: 'Large',
        use: 'The buttons are a group of their own.',
        find: '.docs-space__groups',
        area: 'gap',
        side: 'end',
      },
      {
        name: 'Two buttons',
        detail: 'Small',
        use: 'Far enough apart to press the right one.',
        find: '.superui-card:last-child .docs-space__buttons',
        area: 'gap',
        side: 'bottom',
      },
      {
        name: 'Two cards',
        detail: 'Medium',
        use: 'Items in a list.',
        find: '.docs-anatomy__stage > .superui-stack',
        area: 'gap',
        side: 'end',
      },
    ],
  },
];

const STEPS: Record<string, string> = {
  'spacing-component-xs': 'Extra small',
  'spacing-component-sm': 'Small',
  'spacing-component-md': 'Medium',
  'spacing-component-lg': 'Large',
  'spacing-component-xl': 'Extra large',
  'spacing-layout-section-gap': 'Section',
};

/** Every step as the space between two blocks, at its real size. */
export function SpacingSteps({ values }: TokenValues): React.ReactElement {
  const steps = readValues(values).filter(([token]) => STEPS[token]);
  return (
    <Figure
      label={`The space between two blocks, from small to large. ${steps.map(([token, value]) => `${STEPS[token]}: ${value}`).join('. ')}.`}
    >
      <div className="docs-figure__grid">
        {steps.map(([token, value]) => (
          <Panel key={token} name={STEPS[token]} detail={value}>
            <div className="docs-step">
              <div className="docs-step__block" />
              <div className={`docs-step__space docs-step__space--${token}`} />
              <div className="docs-step__block" />
            </div>
          </Panel>
        ))}
      </div>
    </Figure>
  );
}
