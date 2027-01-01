import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { SectionHeading } from '../../../../packages/components/src/SectionHeading';
import type { Pair, PairGroups } from '../components/Pairs';

const showHeading = (title: string, description?: string) => () => <SectionHeading size="small" title={title} description={description} />;

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <SectionHeading
          title="Team"
          endEnhancer={
            <Button kind="secondary" size="small">
              Invite
            </Button>
          }
        />
      ),
      reason: 'One button is easy to find.',
    },
    dont: {
      show: () => (
        <SectionHeading
          title="Team"
          endEnhancer={
            <Inline gap="spacing-component-xsmall">
              <Button kind="secondary" size="xsmall">
                Invite
              </Button>
              <Button kind="secondary" size="xsmall">
                Export
              </Button>
              <Button kind="secondary" size="xsmall">
                Edit
              </Button>
            </Inline>
          }
        />
      ),
      reason: 'Three buttons fight with the title.',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      do: { show: showHeading('Opening hours'), reason: 'People know at once if they should stop here.' },
      dont: { show: showHeading('Information'), reason: 'It could be anything, so people have to read on.' },
    },
    {
      isFull: true,
      do: { show: showHeading('Your orders'), reason: 'Two words are easy to read while people scroll.' },
      dont: { show: showHeading('Here you can find all your orders'), reason: 'A whole sentence slows everyone down.' },
    },
  ],
  Descriptions: [
    {
      isFull: true,
      do: { show: showHeading('Lunch menu', 'Order before noon for tomorrow.'), reason: 'It helps right now.' },
      dont: { show: showHeading('Lunch menu', 'Here you see our menu for lunch.'), reason: 'It says the title again.' },
    },
  ],
};
