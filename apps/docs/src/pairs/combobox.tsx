import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Combobox } from '../../../../packages/components/src/Combobox';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Dot, OpenList, type OpenListProps, toOptions } from '../samples/combobox';
import { Field } from '../samples/form-field';

const countries = toOptions('Brazil', 'Denmark', 'Japan', 'Kenya', 'Poland', 'Portugal', 'Singapore', 'Turkey');
const team = ['Ada', 'Ben', 'Carla', 'Dev', 'Elif', 'Finn', 'Grace', 'Hugo', 'Ines', 'Jonas', 'Kim', 'Leo', 'Mia', 'Omar'];

/** A field with its open list below. It is a drawing, as the real list opens on top of the page. */
const showOpen = (label: string, typed: string, list: OpenListProps) =>
  function Open() {
    return (
      <Box width="size-container-xsmall">
        <Stack gap="spacing-component-small">
          <Combobox aria-label={label} options={toOptions('Berlin')} inputValue={typed} placeholder="Search for a city" />
          <OpenList {...list} />
        </Stack>
      </Box>
    );
  };

const labels = [
  { label: 'Idea', media: <Dot color="green" /> },
  { label: 'Design', media: <Dot color="orange" /> },
  { label: 'Question', media: <Dot color="amber" /> },
];

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <Field label="Country">
          <Combobox options={countries} placeholder="Search for a country" />
        </Field>
      ),
      reason: 'The list is long. People type “por”, and there is Portugal.',
    },
    dont: {
      show: () => (
        <Field label="Size">
          <Combobox options={toOptions('Small', 'Medium', 'Large')} placeholder="Search for a size" />
        </Field>
      ),
      reason: 'There are three answers, and people have to open a list and search.',
    },
  },
  {
    isStill: true,
    do: {
      show: showOpen('From', '', {
        options: toOptions('Lisbon', 'Osaka', 'Athens', 'Berlin'),
        groups: { 0: 'Your last trips', 2: 'All cities' },
      }),
      reason: 'The cities people chose last come first.',
    },
    dont: {
      show: showOpen('From', '', { options: toOptions('Athens', 'Berlin', 'Buenos Aires', 'Cairo', 'Dakar') }),
      reason: 'Only A to Z, and people look for the same city every time.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Field label="Who is coming?">
            <Combobox options={toOptions(...team)} placeholder="Search for a person" />
          </Field>
          <Paragraph size="small">{`14 people: ${team.join(', ')}`}</Paragraph>
        </Stack>
      ),
      reason: 'The names are listed below, and the field stays small.',
    },
    dont: {
      show: () => (
        <Field label="Who is coming?">
          <Combobox multi options={toOptions(...team)} defaultValue={team} />
        </Field>
      ),
      reason: 'All 14 names are in the field, and push the rest of the form down.',
    },
  },
  {
    isStill: true,
    do: {
      show: () => (
        <Box width="size-container-xsmall">
          <OpenList options={labels} />
        </Box>
      ),
      reason: 'The dot helps people who know the colors, and the word is for everyone.',
    },
    dont: {
      show: () => (
        <Box width="size-container-xsmall">
          <OpenList options={labels.map((label) => ({ ...label, hasNoWords: true }))} />
        </Box>
      ),
      reason: 'Only dots, and people have to guess what they mean.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Hints: [
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="City">
            <Combobox options={toOptions('Berlin', 'Lisbon', 'Osaka')} placeholder="Search for a city" />
          </Field>
        ),
        reason: '“Search” says that people can type.',
      },
      dont: {
        show: () => (
          <Field label="City">
            <Combobox options={toOptions('Berlin', 'Lisbon', 'Osaka')} placeholder="Select" />
          </Field>
        ),
        reason: '“Select” sounds as if people have to scroll through all of them.',
      },
    },
  ],
  'Nothing found': [
    {
      isStill: true,
      do: {
        show: showOpen('City', 'Little Hollow', { options: [], note: 'No city with that name. Try the country.' }),
        reason: 'It says what happened, and what to try next.',
      },
      dont: {
        show: showOpen('City', 'Little Hollow', { options: [], note: 'No results' }),
        reason: 'People stop here, and don’t know what else to do.',
      },
    },
  ],
};
