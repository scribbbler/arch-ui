/* The live examples on the page of Border. */
import React from 'react';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Stack } from '../../../../packages/components/src/Stack';
import { Sample } from '../components/Samples';
import { Field } from './form-field';

type Kind = 'strong' | 'focus';

/** One line, as long as its place. */
export function Line({ kind }: { kind?: Kind }): React.ReactElement {
  return <div className={kind ? `docs-line docs-line--${kind}` : 'docs-line'} />;
}

const LINES: { name: string; kind?: Kind }[] = [{ name: 'Default' }, { name: 'Strong', kind: 'strong' }, { name: 'Focus', kind: 'focus' }];

/** The one on top: the three lines, each with its name. */
export function Lines(): React.ReactElement {
  return (
    <Sample>
      {LINES.map(({ name, kind }) => (
        <Stack key={name} gap="spacing-component-small">
          <Label size="small">{name}</Label>
          <Line kind={kind} />
        </Stack>
      ))}
    </Sample>
  );
}

/** A field to click in, and one with an error. */
export function Fields(): React.ReactElement {
  return (
    <Sample isNarrow>
      <Field id="border-name" label="Project name">
        <Input />
      </Field>
      <Field id="border-people" label="Number of people" error="Your plan goes up to 50 people.">
        <Input defaultValue="120" />
      </Field>
    </Sample>
  );
}
