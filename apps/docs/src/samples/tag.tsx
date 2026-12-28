/* The live examples on the page of Tag. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Divider } from '../../../../packages/components/src/Divider';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { TagGroup } from '../../../../packages/components/src/TagGroup';
import { NamedSamples } from '../components/Samples';

const topics = ['Design', 'Research', 'Marketing', 'Sales', 'Support', 'Finance', 'Legal', 'Travel'].map((label) => ({
  id: label,
  label,
}));

/** The tags people turn on and off. `isOneLine` keeps them on a line that scrolls. */
export function TopicFilter({ isOneLine = false }: { isOneLine?: boolean }): React.ReactElement {
  return (
    <TagGroup
      aria-label="Topic"
      selectionMode="multiple"
      defaultSelected={isOneLine ? [] : ['Sales']}
      overflow={isOneLine ? 'scroll' : 'wrap'}
      size="medium"
      tags={topics}
    />
  );
}

/** The tags people take away. */
export function MyTopics(): React.ReactElement {
  const [tags, setTags] = useState(topics.slice(0, 4));
  return (
    <TagGroup
      aria-label="My topics"
      size="medium"
      tags={tags}
      onRemove={(id) => setTags(tags.filter((tag) => tag.id !== id))}
    />
  );
}

export function TagStates(): React.ReactElement {
  const [isOn, setIsOn] = useState(false);
  return (
    <NamedSamples
      items={[
        {
          name: 'Enabled',
          sample: (
            <Tag clickable size="medium" isChecked={isOn} emphasis={isOn ? 'strong' : 'soft'} onClick={() => setIsOn(!isOn)}>
              Research
            </Tag>
          ),
        },
        {
          name: 'Selected',
          sample: (
            <Tag clickable size="medium" isChecked emphasis="strong">
              Sales
            </Tag>
          ),
        },
        {
          name: 'Disabled',
          sample: (
            <Tag clickable size="medium" disabled>
              Legal
            </Tag>
          ),
        },
        {
          name: 'Disabled, selected',
          sample: (
            <Tag clickable size="medium" disabled isChecked>
              Finance
            </Tag>
          ),
        },
      ]}
    />
  );
}

const FILES = [
  { name: 'Brand guide', team: 'Design', state: 'Approved', variant: 'success' },
  { name: 'Customer interviews', team: 'Research', state: 'In review', variant: 'info' },
  { name: 'Spring campaign', team: 'Marketing', state: 'Overdue', variant: 'danger' },
  { name: 'Logo files', team: 'Design', state: 'In review', variant: 'info' },
] as const;

const TEAMS = ['Design', 'Research', 'Marketing'].map((label) => ({ id: label, label }));

/** Files with a state, and tags that show fewer of them. */
export function FileList({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [teams, setTeams] = useState<string[]>([]);
  const shown = FILES.filter(({ team }) => teams.length === 0 || teams.includes(team));
  return (
    <Box
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack gap="spacing-component-xlarge">
        <TagGroup
          aria-label="Team"
          selectionMode="multiple"
          overflow={isNarrow ? 'scroll' : 'wrap'}
          size={isNarrow ? 'large' : 'medium'}
          tags={TEAMS}
          selected={teams}
          onSelectedChange={setTeams}
        />
        <Stack gap="spacing-component-medium">
          {shown.map(({ name, team, state, variant }, index) => (
            <React.Fragment key={name}>
              {index > 0 && <Divider />}
              <Inline justify="space-between" gap="spacing-component-medium" wrap={false}>
                <Stack gap="spacing-component-xsmall">
                  <Label>{name}</Label>
                  <Paragraph size="small" color="color-text-subtle">
                    {team}
                  </Paragraph>
                </Stack>
                <Tag variant={variant}>{state}</Tag>
              </Inline>
            </React.Fragment>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
}
