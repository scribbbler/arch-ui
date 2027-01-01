/*
 * The live examples on the page of Combobox. The pairs of other pages use `OpenList` too. A test loads
 * those without the site, so this file can't use `Samples`.
 */
import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Combobox } from '../../../../packages/components/src/Combobox';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Field } from './form-field';

/** Options that only have a name. */
export const toOptions = (...labels: string[]) => labels.map((label) => ({ id: label, label }));

export interface OpenListProps {
  options: { label: string; media?: React.ReactNode; isChosen?: boolean; hasNoWords?: boolean }[];
  /** The place in the list where the pointer is. */
  current?: number;
  /** A name above some of the options, by their place. */
  groups?: Record<number, string>;
  /** Words in place of the options, when nothing fits. */
  note?: string;
}

/**
 * The open list, for a drawing. The real one opens on top of the page, and closes when people go on.
 * It has the same elements and classes, without the roles, as nothing here can be picked.
 */
export function OpenList({ options, current, groups = {}, note }: OpenListProps): React.ReactElement {
  return (
    <ul className="superui-combobox__listbox superui-combobox__listbox--medium docs-guidance__in-place">
      {options.map(({ label, media, isChosen, hasNoWords }, index) => (
        <React.Fragment key={label}>
          {groups[index] && <li className="superui-combobox__group-name">{groups[index]}</li>}
          <li className={`superui-combobox__option${index === current ? ' superui-combobox__option--focused' : ''}`}>
            {media && <span className="superui-combobox__media">{media}</span>}
            {!hasNoWords && <span className="superui-combobox__text">{label}</span>}
            {isChosen && <CheckIcon className="superui-combobox__check" />}
          </li>
        </React.Fragment>
      ))}
      {note && <li className="superui-combobox__empty">{note}</li>}
    </ul>
  );
}

const cities = toOptions('Athens', 'Berlin', 'Buenos Aires', 'Lisbon', 'Nairobi', 'Osaka', 'Toronto', 'Warsaw');

/** A dot in the color of a label. The name beside it says the same. */
export const Dot = ({ color }: { color: string }) => (
  <svg viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10" fill={`var(--color-${color}-300, currentColor)`} />
  </svg>
);

const labels = [
  { id: 'idea', label: 'Idea', group: 'Plans', description: 'Something we could add', media: <Dot color="green" /> },
  { id: 'design', label: 'Design', group: 'Plans', description: 'How it should look', media: <Dot color="orange" /> },
  { id: 'question', label: 'Question', group: 'Problems', description: 'Someone needs an answer', media: <Dot color="amber" /> },
  { id: 'bug', label: 'Bug', group: 'Problems', description: 'Something doesn’t work', media: <Dot color="gray" /> },
];

/** The one on top. In a narrow window it can open in a sheet. */
export function CityField({ opensInSheet = false }: { opensInSheet?: boolean }): React.ReactElement {
  return (
    <Field label="City">
      <Combobox options={cities} placeholder="Search for a city" phoneLayout={opensInSheet ? 'sheet' : 'list'} />
    </Field>
  );
}

export function LabelField(): React.ReactElement {
  return (
    <Field label="Label">
      <Combobox options={labels} defaultValue="design" />
    </Field>
  );
}

export function LabelsField(): React.ReactElement {
  return (
    <Field label="Labels">
      <Combobox options={labels} multi defaultValue={['idea', 'bug']} />
    </Field>
  );
}

export function SkillsField(): React.ReactElement {
  return (
    <Field label="Your skills">
      <Combobox multi creatable defaultValue={['Writing']} options={toOptions('Writing', 'Design', 'Translation')} />
    </Field>
  );
}

/** For `NamedSamples`. */
export const comboboxStates = [
  {
    name: 'Empty',
    sample: (
      <Field label="City">
        <Combobox options={cities} placeholder="Search for a city" />
      </Field>
    ),
  },
  {
    name: 'Filled',
    sample: (
      <Field label="City">
        <Combobox options={cities} defaultValue="Lisbon" />
      </Field>
    ),
  },
  {
    name: 'Error',
    sample: (
      <Field label="City" error="Choose the city you leave from.">
        <Combobox options={cities} placeholder="Search for a city" />
      </Field>
    ),
  },
  {
    name: 'Success',
    sample: (
      <Field label="City" success="We deliver there.">
        <Combobox options={cities} defaultValue="Berlin" />
      </Field>
    ),
  },
  {
    name: 'Read-only',
    sample: (
      <Field label="City" readOnly>
        <Combobox options={cities} defaultValue="Osaka" />
      </Field>
    ),
  },
  {
    name: 'Disabled',
    sample: (
      <Field label="City" hint="Choose a country first." disabled>
        <Combobox options={cities} placeholder="Search for a city" />
      </Field>
    ),
  },
];

/** For `NamedSamples`. */
export const comboboxLoading = [
  {
    name: 'Loading',
    sample: (
      <Field label="Reviewer">
        <Combobox options={[]} loading placeholder="Search for a person" />
      </Field>
    ),
  },
  {
    name: 'Complete',
    sample: (
      <Field label="Reviewer">
        <Combobox options={toOptions('Ada Reed', 'Omar Haddad')} defaultValue="Ada Reed" complete />
      </Field>
    ),
  },
  {
    name: 'Incomplete',
    sample: (
      <Field label="Reviewer" error="We couldn’t save that. Try again.">
        <Combobox options={toOptions('Ada Reed', 'Omar Haddad')} defaultValue="Ada Reed" incomplete />
      </Field>
    ),
  },
];

export function LongChoice(): React.ReactElement {
  return (
    <Field label="Department">
      <Combobox
        options={toOptions('Customer support and returns for Northern Europe', 'Finance')}
        defaultValue="Customer support and returns for Northern Europe"
      />
    </Field>
  );
}

const from = (isPhone: boolean) => (
  <Field label="From">
    <Combobox options={cities} defaultValue="Berlin" phoneLayout={isPhone ? 'sheet' : 'list'} />
  </Field>
);
const to = (isPhone: boolean) => (
  <Field label="To">
    <Combobox options={cities} placeholder="Search for a city" phoneLayout={isPhone ? 'sheet' : 'list'} />
  </Field>
);
const day = (
  <Field label="Day">
    <Input autoComplete="off" defaultValue="Tuesday, March 10" />
  </Field>
);

/** A search for a train on a phone. The fields are below each other, and the lists open in a sheet. */
export function NarrowTrip(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {from(true)}
      {to(true)}
      {day}
      <Button fullWidth>Show trains</Button>
    </Box>
  );
}

/** The same search on a wide screen, in one row. */
export function WideTrip(): React.ReactElement {
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 3 }} colGap="spacing-component-large">
        {from(false)}
        {to(false)}
        {day}
      </Grid>
      <Inline>
        <Button>Show trains</Button>
      </Inline>
    </Box>
  );
}
