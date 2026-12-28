/* The live examples on the page of Checkbox. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox, type CheckboxProps } from '../../../../packages/components/src/Checkbox';
import { CheckboxGroup } from '../../../../packages/components/src/CheckboxGroup';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

/** One checkbox that keeps track itself, except the one with a dash. */
const box = (name: string, props: CheckboxProps) => ({
  name,
  sample: (
    <Checkbox defaultChecked={false} {...props}>
      Weekly report
    </Checkbox>
  ),
});

export function CheckboxStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={3}
      items={[
        box('Enabled', {}),
        box('Selected', { defaultChecked: true }),
        box('Some selected', { indeterminate: true }),
        box('Error', { isError: true }),
        box('Disabled', { disabled: true }),
        box('Disabled, selected', { disabled: true, defaultChecked: true }),
      ]}
    />
  );
}

const TEAMS = ['Design', 'Marketing', 'Sales', 'Support'];

/** People choose who gets a file. The button says how many teams there are. */
function Share({ direction, isNarrow = false }: { direction?: 'horizontal'; isNarrow?: boolean }): React.ReactElement {
  const [teams, setTeams] = useState(['Design']);
  const [message, setMessage] = useState('');
  const count = `${teams.length} ${teams.length === 1 ? 'team' : 'teams'}`;
  const button = (
    <Button
      fullWidth={isNarrow}
      onClick={() => setMessage(teams.length ? `Shared with ${count}.` : 'Check at least one team first.')}
    >
      {teams.length ? `Share with ${count}` : 'Share'}
    </Button>
  );
  return (
    <Stack gap="spacing-component-xlarge">
      <CheckboxGroup
        legend="Who should see the budget?"
        selectAllLabel="Every team"
        direction={direction}
        value={teams}
        onChange={(next) => {
          setTeams(next);
          setMessage('');
        }}
      >
        {TEAMS.map((team) => (
          <Checkbox key={team} value={team}>
            {team}
          </Checkbox>
        ))}
      </CheckboxGroup>
      <Inline gap="spacing-component-large">
        {button}
        <div role="status">
          <Paragraph size="small">
            {message}
        </Paragraph>
        </div>
      </Inline>
    </Stack>
  );
}

export const NarrowShare = () => (
  <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
    <Share isNarrow />
  </Box>
);

export const WideShare = () => <Share direction="horizontal" />;
