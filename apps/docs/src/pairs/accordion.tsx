import React from 'react';
import { Accordion, type AccordionItem } from '../../../../packages/components/src/Accordion';
import { Alert } from '../../../../packages/components/src/Alert';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { DescriptionDetail, DescriptionList, DescriptionTerm } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { TreeView } from '../../../../packages/components/src/TreeView';
import type { Pair, PairGroups } from '../components/Pairs';

/** Sections with only a title. Nobody needs the text to see what the pair is about. */
const makeItems = (...titles: string[]): AccordionItem[] => titles.map((title) => ({ title, content: 'You find the answer here.' }));

const CLASS_FACTS = { Where: 'Mill Road 12', When: 'Friday, 6 PM', Bring: 'An apron' };

const LIBRARY: AccordionItem[] = [
  { title: 'Who can get a card?', content: 'Everyone who lives in the city.' },
  { title: 'What does it cost?', content: 'Nothing, for one year. Then €10 for each year after that.' },
  { title: 'How many books can I take?', content: 'Ten at a time, for four weeks.' },
];

const DELIVERY = ['How long does it take?', 'Is it free?', 'Can I pick it up?'];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Label size="large">Cooking class</Label>
          <Paragraph>€45 per person</Paragraph>
          <Accordion items={makeItems('What we cook', 'Who teaches')} />
        </Stack>
      ),
      reason: 'Everyone sees the price. The sections only hold details.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Label size="large">Cooking class</Label>
          <Accordion items={makeItems('What we cook', 'Who teaches', 'Costs')} />
        </Stack>
      ),
      reason: 'The price hides in “Costs”. People book, and find out later.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <DescriptionList>
          {Object.entries(CLASS_FACTS).map(([term, detail]) => (
            <React.Fragment key={term}>
              <DescriptionTerm>{term}</DescriptionTerm>
              <DescriptionDetail>{detail}</DescriptionDetail>
            </React.Fragment>
          ))}
        </DescriptionList>
      ),
      reason: 'Everyone needs these three facts, so they are just there.',
    },
    dont: {
      show: () => <Accordion items={Object.entries(CLASS_FACTS).map(([title, content]) => ({ title, content }))} defaultExpanded={[0]} />,
      reason: 'Three presses for three short lines.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Accordion
          defaultExpanded={[1]}
          items={[
            ...makeItems('About you'),
            {
              title: 'Address: one thing is missing',
              content: (
                <FormControl invalid>
                  <FormLabel>Street</FormLabel>
                  <Input />
                  <FormErrorMessage>Enter a street and a number.</FormErrorMessage>
                </FormControl>
              ),
            },
            ...makeItems('Documents'),
          ]}
        />
      ),
      reason: 'The section with the mistake is open, and its title says so.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Alert variant="danger" title="Something is missing" />
          <Accordion items={makeItems('About you', 'Address', 'Documents')} />
        </Stack>
      ),
      reason: 'All sections are closed. People open one after the other to find the mistake.',
    },
  },
  {
    isFull: true,
    do: { show: () => <Accordion items={LIBRARY} />, reason: 'People see all titles at once, and open what they need.' },
    dont: {
      show: () => <Accordion allowMultiple defaultExpanded={[0, 1, 2]} items={LIBRARY} />,
      reason: 'Everything is open, so people scroll through all of it. Open one at most.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <TreeView
          aria-label="Documents"
          showGuides
          items={[
            {
              id: 'documents',
              label: 'Documents',
              isExpanded: true,
              children: [{ id: '2027', label: '2027', isExpanded: true, children: [{ id: 'invoices', label: 'Invoices' }] }],
            },
          ]}
        />
      ),
      reason: 'A tree shows what is inside what.',
    },
    dont: {
      show: () => (
        <Accordion
          defaultExpanded={[0]}
          items={[{ title: 'Documents', content: <Accordion defaultExpanded={[0]} items={[{ title: '2027', content: 'Invoices' }]} /> }]}
        />
      ),
      reason: 'Two accordions look like one. People don’t know which title they opened.',
    },
  },
  {
    isFull: true,
    do: { show: () => <Accordion variant="inset" items={makeItems(...DELIVERY)} />, reason: 'Three questions about delivery make one block.' },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          {DELIVERY.map((title) => (
            <Accordion key={title} variant="inset" items={makeItems(title)} />
          ))}
        </Stack>
      ),
      reason: 'Each question has its own box, as if they had nothing to do with each other.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      do: {
        show: () => <Accordion items={makeItems('What to bring', 'Where we meet')} />,
        reason: 'The title says what is inside, so people know if it’s worth a press.',
      },
      dont: { show: () => <Accordion items={makeItems('More', 'Good to know')} />, reason: 'Both titles could hide anything.' },
    },
    {
      isFull: true,
      do: {
        show: () => <Accordion items={makeItems('How do I pay?', 'Can I cancel?', 'Where do I park?')} />,
        reason: 'All three are questions, and easy to run your eyes down.',
      },
      dont: {
        show: () => <Accordion items={makeItems('How do I pay?', 'Cancellation', 'Park behind the house')} />,
        reason: 'A question, a name and an order don’t fit together.',
      },
    },
  ],
};
