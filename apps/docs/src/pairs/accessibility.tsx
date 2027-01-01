import React, { useState } from 'react';
import { ArrowSelectorToolIcon } from '@superuikit/icons/ArrowSelectorToolIcon';
import { MoreVertIcon } from '@superuikit/icons/MoreVertIcon';
import { Alert } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
import type { Pair, PairGroups } from '../components/Pairs';
import { People } from '../samples/accessibility';
import { Field } from '../samples/form-field';
import { Heard } from '../samples/screen-readers';

/* ─── Navigation ─────────────────────────────────────────────────────────────── */

const more = (name: string) => (
  <Button kind="tertiary" size="small" shape="square" aria-label={`More for ${name}`}>
    <MoreVertIcon size={20} />
  </Button>
);

const showContracts = (withButton: (index: number) => boolean) => () => (
  <List>
    {['Rent contract', 'Phone contract'].map((name, index) => (
      <ListItem key={name} endEnhancer={withButton(index) && more(name)}>
        {name}
      </ListItem>
    ))}
  </List>
);

const ContractsUnderMouse = (): React.ReactElement => (
  <div className="docs-accessibility-mouse">
    {showContracts((index) => index === 0)()}
    <ArrowSelectorToolIcon size={24} filled />
  </div>
);

const showShare = (title?: string) => () => (
  <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
    <Stack gap="spacing-component-large">
      {title && (
        <Heading level={4} size="xsmall">
          {title}
        </Heading>
      )}
      <Field label="Email">
        <Input type="email" />
      </Field>
      <Inline>
        <Button size="small">Send</Button>
      </Inline>
    </Stack>
  </Box>
);

const JOB = [
  ['What you do', 'You repair bikes, and talk with the people who ride them.'],
  ['How to apply', 'Call us, or come by on a Friday.'],
];

const showJob = (isHeading: boolean, heard: string) => () => (
  <Stack gap="spacing-component-large">
    {JOB.map(([title, text]) => (
      <Stack key={title} gap="spacing-component-xsmall">
        {isHeading ? (
          <Heading level={4} size="xsmall">
            {title}
          </Heading>
        ) : (
          <Paragraph className="docs-accessibility-bold">{title}</Paragraph>
        )}
        <Paragraph size="small">{text}</Paragraph>
      </Stack>
    ))}
    <Heard>{heard}</Heard>
  </Stack>
);

/* ─── Layout ─────────────────────────────────────────────────────────────────── */

const showInvitation = (answers: React.ReactElement) => () => (
  <Stack gap="spacing-component-medium">
    <Label size="large">Dinner on Sunday, 7 PM</Label>
    <Paragraph size="small">Can you come?</Paragraph>
    {answers}
  </Stack>
);

const PRICES = { Soup: 6, Bread: 2, Tea: 3 };

/** What people choose, and what it costs together. */
function Lunch({ isTotalFirst = false }: { isTotalFirst?: boolean }): React.ReactElement {
  const [chosen, setChosen] = useState(['Soup', 'Tea']);
  const change = (name: string) => setChosen(chosen.includes(name) ? chosen.filter((each) => each !== name) : [...chosen, name]);
  const total = Object.entries(PRICES).reduce((sum, [name, price]) => sum + (chosen.includes(name) ? price : 0), 0);
  const sum = <Label key="total">Together: €{total}</Label>;
  return (
    <Stack gap="spacing-component-medium">
      {isTotalFirst && sum}
      {Object.entries(PRICES).map(([name, price]) => (
        <Checkbox key={name} checked={chosen.includes(name)} onChange={() => change(name)}>
          {`${name}, €${price}`}
        </Checkbox>
      ))}
      {!isTotalFirst && sum}
    </Stack>
  );
}

const showProgram = (heard: string) => () => (
  <Stack gap="spacing-component-large">
    <Grid columns={2} gap="spacing-component-small">
      <Label>9 AM</Label>
      <Paragraph>Breakfast</Paragraph>
      <Label>10 AM</Label>
      <Paragraph>First talk</Paragraph>
    </Grid>
    <Heard>{heard}</Heard>
  </Stack>
);

/* ─── Time ───────────────────────────────────────────────────────────────────── */

const showLetter = (text: string, message: React.ReactElement) => () => (
  <Stack gap="spacing-component-large">
    <Field label="Tell us why you want the job">
      <Textarea rows={3} defaultValue={text} />
    </Field>
    {message}
  </Stack>
);

const nothing = () => undefined;

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Navigation: [
    {
      isFull: true,
      do: { show: showContracts(() => true), reason: 'The buttons are always there, for a mouse, a finger and the keyboard.' },
      dont: { show: () => <ContractsUnderMouse />, reason: 'The button shows up only under a mouse. Everyone else never finds it.' },
    },
    {
      isFull: true,
      do: { show: showShare('Share this album'), reason: 'The title says where people are, before the first field.' },
      dont: { show: showShare(), reason: 'An email to whom, and about what? Listeners start here, and have to guess.' },
    },
    {
      isFull: true,
      do: { show: showJob(true, '2 headings: What you do, How to apply'), reason: 'People who listen get a list of titles, and jump to the right one.' },
      dont: { show: showJob(false, 'No headings on this page'), reason: 'The titles are only bold text. People have to listen to everything.' },
    },
  ],
  Layout: [
    {
      do: {
        show: showInvitation(
          <Inline gap="spacing-component-small">
            <Button>Yes</Button>
            <Button kind="secondary">No</Button>
          </Inline>,
        ),
        reason: 'Two large buttons with space between them. A thumb hits the right one.',
      },
      dont: {
        show: showInvitation(
          <div className="docs-accessibility-tiny">
            <Link href="#layout">Yes</Link>
            <Link href="#layout">No</Link>
          </div>,
        ),
        reason: 'Two tiny words side by side. People say no by mistake.',
      },
    },
    {
      do: { show: () => <Lunch />, reason: 'People choose, and the next thing they read is the new sum.' },
      dont: { show: () => <Lunch isTotalFirst />, reason: 'The sum changes above, where people have already been. Many miss it.' },
    },
    {
      isFull: true,
      do: { show: showProgram('9 AM, Breakfast, 10 AM, First talk'), reason: 'It is read as it looks: a time, then what happens.' },
      dont: { show: showProgram('9 AM, 10 AM, Breakfast, First talk'), reason: 'First all times, then all names. Nobody knows what starts when.' },
    },
  ],
  Time: [
    {
      isFull: true,
      do: {
        show: showLetter(
          'I have worked with children for six years, and',
          <Alert variant="warning" title="Are you still writing?" description="We sign you out in 5 minutes." actionText="Stay signed in" onAction={nothing} />,
        ),
        reason: 'It warns in time, and one press is enough to go on.',
      },
      dont: {
        show: showLetter('', <Alert variant="danger" title="You were signed out" description="Your text wasn’t saved." />),
        reason: 'Someone who types with one finger loses an hour of work.',
      },
    },
  ],
  Pictures: [
    {
      isFull: true,
      do: { show: () => <People looks={['older', 'wheelchair', 'headscarf', 'curls']} />, reason: 'Many kinds of people. More of us think: this is for me.' },
      dont: { show: () => <People looks={['young', 'young', 'young', 'young']} />, reason: 'One kind of person, four times. Everyone else feels like a guest.' },
    },
  ],
};
