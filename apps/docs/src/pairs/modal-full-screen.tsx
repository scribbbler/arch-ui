import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
import type { Pair, PairGroups } from '../components/Pairs';
import { field, fields, LoseChanges, ModalDrawing, twoButtons, Window } from '../samples/modal';

const text = (
  <FormControl>
    <FormLabel>Text</FormLabel>
    <Textarea rows={3} defaultValue="The first bus leaves at six. After that, one comes every ten minutes." />
  </FormControl>
);

const write = (drawing: Partial<React.ComponentProps<typeof ModalDrawing>> = {}) => (
  <Window isLow>
    <ModalDrawing isFull title="New article" buttons={twoButtons('Cancel', 'Save article')} {...drawing}>
      {text}
    </ModalDrawing>
  </Window>
);

export default [
  {
    isFull: true,
    isStill: true,
    do: { show: () => write(), reason: 'Writing takes a while, and nothing else on the screen calls for attention.' },
    dont: {
      show: () => (
        <Window isLow>
          <ModalDrawing isFull title="Your name" buttons={twoButtons('Cancel', 'Save name')}>
            {field('Name')}
          </ModalDrawing>
        </Window>
      ),
      reason: 'For one short field, people lose the whole page they were on.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: () => write(), reason: 'The title says where people are, and the cross brings them back.' },
    dont: {
      show: () => write({ title: undefined, buttons: <Button>Save article</Button> }),
      reason: 'It looks like a new page. Without a cross, people close the whole browser window.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Window isLow>
          <ModalDrawing isFull title="New article" buttons={twoButtons('Cancel', 'Save article')}>
            {text}
          </ModalDrawing>
          <div className="docs-window__shade" />
          <div className="docs-window__middle">
            <LoseChanges />
          </div>
        </Window>
      ),
      reason: 'The cross asks before it closes, so an hour of work stays.',
    },
    dont: {
      show: () => (
        <Window
          isLow
          page={
            <Stack gap="spacing-component-large">
              <Paragraph>Your articles</Paragraph>
              <Paragraph color="color-text-subtle">You have no articles yet.</Paragraph>
              <Inline>
                <Button>New article</Button>
              </Inline>
            </Stack>
          }
        />
      ),
      reason: 'One press on the cross, and people are back at an empty list.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: () => write({ buttons: <Button>Save article</Button> }), reason: 'It comes after the last field, and close to the thumb.' },
    dont: {
      show: () => (
        <Window isLow>
          <ModalDrawing
            isFull
            title={
              <Inline gap="spacing-component-medium">
                New article
                <Button size="small">Save article</Button>
              </Inline>
            }
          >
            {text}
          </ModalDrawing>
        </Window>
      ),
      reason: 'Up there, it is far from the thumb.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Button labels': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Window isLow>
            <ModalDrawing isFull title="New article" buttons={twoButtons('Cancel', 'Save article')}>
              {fields(field('Headline', 'A bus every ten minutes'))}
            </ModalDrawing>
          </Window>
        ),
        reason: 'The button has a verb and the thing from the title.',
      },
      dont: {
        show: () => (
          <Window isLow>
            <ModalDrawing isFull title="New article" buttons={twoButtons('Cancel', 'Done')}>
              {fields(field('Headline', 'A bus every ten minutes'))}
            </ModalDrawing>
          </Window>
        ),
        reason: 'People can’t tell if “Done” saves the article or only closes it.',
      },
    },
  ],
};
