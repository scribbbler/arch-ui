import React from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { nothing, type AnatomyData, type AnatomyPart } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';

const container = {
  name: 'Container',
  need: 'required',
  use: 'Its color fits the message.',
  find: '.superui-alert',
} satisfies AnatomyPart;

const parts = [
  {
    name: 'Title',
    need: 'optional',
    use: 'Says what happened.',
    find: '.superui-alert__title',
    side: 'top',
  },
  {
    name: 'Description',
    need: 'optional',
    use: 'Says what to do next.',
    find: '.superui-alert__description',
    side: 'bottom',
    narrowSide: 'end',
  },
  {
    name: 'Action',
    need: 'optional',
    use: 'Solves the problem right here.',
    find: '.superui-alert__action',
    side: 'bottom',
  },
  {
    name: 'Close button',
    need: 'optional',
    use: 'Puts the message away.',
    find: '.superui-alert__close',
    side: 'end',
  },
] satisfies AnatomyPart[];

export default [
  {
    caption: 'With an icon',
    width: 'medium',
    show: () => (
      <Alert
        variant="info"
        title="New prices in May"
        description="Your plan stays the same until then."
        actionText="See prices"
        onAction={nothing}
        onClose={nothing}
      />
    ),
    parts: [
      container,
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows the kind of message without color.',
        find: '.superui-alert__icon',
        side: 'start',
      },
      ...parts,
    ],
  },
  {
    caption: 'With a badge',
    width: 'medium',
    show: () => (
      <Alert
        illustration={<ExampleBadge name="information" size={40} />}
        title="Folders can be shared"
        description="Open one and press Share."
        actionText="Try it"
        onAction={nothing}
        onClose={nothing}
      />
    ),
    parts: [
      container,
      {
        name: 'Badge',
        need: 'optional',
        use: 'A small drawing in the place of the icon, for an alert that people should notice.',
        find: '.superui-illustration-slot',
        side: 'start',
      },
      ...parts,
    ],
  },
] satisfies AnatomyData;
