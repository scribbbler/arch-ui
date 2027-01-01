import React from 'react';
import { StarShineIcon } from '@superuikit/icons/StarShineIcon';
import { AiLauncher } from '../../../../packages/components/src/AiChat';
import { AiLabel, AiMessage } from '../../../../packages/components/src/AiMessage';
import { Alert } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field } from '../samples/form-field';
import '../samples/ai-when-to-use.css';

const nothing = () => undefined;

const named = (name: string, hasLabel: boolean) => (
  <Inline gap="spacing-component-small">
    {hasLabel && <AiLabel />}
    <Label>{name}</Label>
  </Inline>
);

/** Notes of a meeting. Only the short version is written by AI. */
const showNotes = (isAllAi: boolean) => () => (
  <Stack gap="spacing-component-large">
    <Stack gap="spacing-component-small">
      {named('In short', true)}
      <Paragraph size="small">The move is on June 3. Nora orders the boxes.</Paragraph>
    </Stack>
    <Stack gap="spacing-component-small">
      {named('Newest first', isAllAi)}
      <Paragraph size="small">Omar, May 2: who has the keys?</Paragraph>
    </Stack>
    <Stack gap="spacing-component-small">
      {named('Who was there', isAllAi)}
      <Paragraph size="small">Nora, Omar and Mei</Paragraph>
    </Stack>
  </Stack>
);

const showBill = (total: React.ReactElement) => () => (
  <Stack gap="spacing-component-large">
    <List>
      {[
        ['Paint', '€48'],
        ['Two brushes', '€11'],
      ].map(([name, price]) => (
        <ListItem key={name} endEnhancer={<Label isMono>{price}</Label>}>
          {name}
        </ListItem>
      ))}
    </List>
    {total}
  </Stack>
);

const showTitle = (title: string, end: React.ReactElement) => () => (
  <Stack gap="spacing-component-small">
    <Field label="Name of the album">
      <Input defaultValue={title} />
    </Field>
    {end}
  </Stack>
);

const reply = 'Hi Omar, thank you for the plan. Friday at 2 PM works for me. I’ll bring the drawings. Ada';

const showReply = (end: React.ReactElement) => () => (
  <Stack gap="spacing-component-medium">
    <Inline gap="spacing-component-small">
      <AiLabel /> <Label size="small">Suggested reply</Label>
    </Inline>
    {end}
  </Stack>
);

const showLetters = (text: string) => () => (
  <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
    <Stack gap="spacing-component-medium">
      <Label size="large">Search in your letters</Label>
      <Paragraph size="small">{text}</Paragraph>
      <Inline>
        <Button size="small">Turn on</Button>
      </Inline>
    </Stack>
  </Box>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: showNotes(false), reason: 'Only the summary is written by AI, so people know what to check.' },
    dont: { show: showNotes(true), reason: 'Sorting and a list of names need no AI. When everything says it, the word means nothing.' },
  },
  {
    isFull: true,
    do: {
      show: showBill(
        <Inline justify="space-between">
          <Label>Total</Label>
          <Label isMono>€59</Label>
        </Inline>,
      ),
      reason: 'A sum has one right answer, and a computer can add.',
    },
    dont: {
      show: showBill(
        <AiMessage name="Help assistant" isAnnounced={false}>
          Your total should be around €60.
        </AiMessage>,
      ),
      reason: 'People have to pay an exact amount. A guess doesn’t help.',
    },
  },
  {
    isFull: true,
    do: {
      show: showTitle(
        '',
        <Inline>
          <Button kind="secondary" size="small">
            Suggest a name
          </Button>
        </Inline>,
      ),
      reason: 'The field is theirs. People ask for an idea when they want one.',
    },
    dont: {
      show: showTitle(
        'Golden moments by the sea',
        <Inline gap="spacing-component-small">
          <AiLabel /> <Paragraph size="small">We found a name for you</Paragraph>
        </Inline>,
      ),
      reason: 'Nobody asked. People have to delete it before they can start.',
    },
  },
  {
    isFull: true,
    do: {
      show: showReply(
        <>
          <Textarea rows={4} aria-label="Suggested reply" defaultValue={reply} />
          <Inline>
            <Button size="small">Send</Button>
          </Inline>
        </>,
      ),
      reason: 'AI writes, and a person reads it, changes it and sends it.',
    },
    dont: {
      show: showReply(
        <>
          <Paragraph size="small">{reply}</Paragraph>
          <Alert variant="success" title="Sent to Omar" />
        </>,
      ),
      reason: 'It’s sent already. If Friday is wrong, Ada has to explain it.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'AI disclosure': [
    {
      do: { show: () => <AiLauncher onClick={nothing}>Ask the help assistant</AiLauncher>, reason: 'A plain name and a plain button. People see a tool.' },
      dont: {
        show: () => (
          <Button className="docs-ai-when-to-use-magic" startEnhancer={<StarShineIcon size={20} />}>
            Chat with Luna
          </Button>
        ),
        reason: 'Is Luna a person? The colors and stars promise magic, and don’t say what it does.',
      },
    },
  ],
  Privacy: [
    {
      isFull: true,
      do: {
        show: showLetters('Only you can find them. We keep nothing of what you search for.'),
        reason: 'It answers the first question people have about private letters.',
      },
      dont: {
        show: showLetters('Our smart new AI reads and understands every letter you have.'),
        reason: 'It’s proud of AI. People only hear that someone reads their letters.',
      },
    },
  ],
};
