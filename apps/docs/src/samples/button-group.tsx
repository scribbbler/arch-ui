/* The live examples on the page of Button group. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonGroup, type ButtonGroupProps } from '../../../../packages/components/src/ButtonGroup';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

const toButtons = (words: string[]) => words.map((word) => <Button key={word}>{word}</Button>);

export const Times = () => (
  <ButtonGroup aria-label="Time of day" overflow="wrap" defaultSelected={0}>
    {toButtons(['Morning', 'Afternoon', 'Evening'])}
  </ButtonGroup>
);

export const Days = () => (
  <ButtonGroup mode="checkbox" aria-label="Days" overflow="wrap" defaultSelected={[1, 3]}>
    {toButtons(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])}
  </ButtonGroup>
);

export const Topics = ({ name, overflow }: { name: string; overflow: ButtonGroupProps['overflow'] }) => (
  <ButtonGroup aria-label={name} overflow={overflow} defaultSelected={0}>
    {toButtons(['Local news', 'Business and money', 'Science and nature', 'Food and drink', 'Sports results'])}
  </ButtonGroup>
);

export function GroupStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={3}
      items={[
        {
          name: 'Selected, and enabled',
          sample: (
            <ButtonGroup aria-label="Size of the box" defaultSelected={0}>
              {toButtons(['Small', 'Large'])}
            </ButtonGroup>
          ),
        },
        {
          name: 'One disabled',
          sample: (
            <ButtonGroup aria-label="Size of the box, one disabled" defaultSelected={0}>
              <Button>Small</Button>
              <Button disabled>Large</Button>
            </ButtonGroup>
          ),
        },
        {
          name: 'All disabled',
          sample: (
            <ButtonGroup aria-label="Size of the box, disabled" defaultSelected={0} disabled>
              {toButtons(['Small', 'Large'])}
            </ButtonGroup>
          ),
        },
      ]}
    />
  );
}

const TIMES = ['Morning', 'Noon', 'Evening'];
const EXTRAS = ['Gift wrap', 'Card', 'Ribbon'];

/** One time, any extras, and a sentence that says what people get. */
function useDelivery(screen: string) {
  const [time, setTime] = useState(0);
  const [extras, setExtras] = useState([1]);
  const question = (words: string, group: React.ReactNode) => (
    <Stack gap="spacing-component-small">
      <Label>{words}</Label>
      {group}
    </Stack>
  );
  const when = question(
    'When should we bring it?',
    <ButtonGroup aria-label={`Time ${screen}`} overflow="wrap" selected={time} onChange={(_, index) => setTime(index)}>
      {toButtons(TIMES)}
    </ButtonGroup>,
  );
  const more = question(
    'Anything extra?',
    <ButtonGroup
      mode="checkbox"
      aria-label={`Extras ${screen}`}
      overflow="wrap"
      selected={extras}
      onChange={(_, index) =>
        setExtras(extras.includes(index) ? extras.filter((other) => other !== index) : [...extras, index])
      }
    >
      {toButtons(EXTRAS)}
    </ButtonGroup>,
  );
  const result = (
    <div role="status">
      <Paragraph size="small" color="color-text-subtle">
        {TIMES[time]}, {extras.length === 0 ? 'nothing extra' : EXTRAS.filter((_, index) => extras.includes(index)).join(' and ')}
    </Paragraph>
    </div>
  );
  return { when, more, result };
}

export function NarrowDelivery(): React.ReactElement {
  const { when, more, result } = useDelivery('on a phone');
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-large">
        {when}
        {more}
        {result}
      </Stack>
    </Box>
  );
}

export function WideDelivery(): React.ReactElement {
  const { when, more, result } = useDelivery('on a computer');
  return (
    <Box isContainer>
      <Stack gap="spacing-component-large">
        <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
          {when}
          {more}
        </Grid>
        {result}
      </Stack>
    </Box>
  );
}
