import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/link.css';

/** An order with a page to open, and something to do. */
const showOrder = (cancel: React.ReactElement) =>
  function Order() {
    return (
      <Stack gap="spacing-component-medium">
        <Label>Order 2048, two chairs</Label>
        <Inline gap="spacing-component-large">
          {cancel}
          <Link href="#invoice">See the invoice</Link>
        </Inline>
      </Stack>
    );
  };

const HELP = ['Change your password', 'Invite a guest', 'Export a list'];
/** Another look for each link. Our own component has only one. */
const LOOKS = ['colored', 'bold', 'gray'];

export default [
  {
    do: {
      show: showOrder(
        <Button size="small" kind="secondary">
          Cancel order
        </Button>,
      ),
      reason: 'Canceling does something, so it is a button. The invoice is a page, so it is a link.',
    },
    dont: {
      show: showOrder(<Link href="#cancel">Cancel order</Link>),
      reason: 'It looks like a page about canceling. People press it to read more, and the order is gone.',
    },
    hasBox: true,
  },
  {
    do: {
      show: () => (
        <Paragraph>
          The office has moved. <Link href="#map">See the new address</Link>.
        </Paragraph>
      ),
      reason: 'The line tells everyone that they can press these words.',
    },
    dont: {
      show: () => (
        <Paragraph>
          The office has moved. <span className="docs-link-drawing">See the new address</span>.
        </Paragraph>
      ),
      reason: 'Without the line, a link looks like the text around it.',
    },
  },
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Paragraph size="small">The library is open every day except Sunday.</Paragraph>
          <Paragraph>
            <Link href="#hours">See the opening hours</Link>
          </Paragraph>
        </Stack>
      ),
      reason: 'On a line of its own, a thumb can hit it.',
    },
    dont: {
      show: () => (
        <Paragraph size="small">
          The library is open every day except Sunday, and the <Link href="#hours">opening hours</Link> and the{' '}
          <Link href="#rules">house rules</Link> are different in summer.
        </Paragraph>
      ),
      reason: 'In small text, people press the link beside it by mistake.',
    },
  },
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {HELP.map((words) => (
            <Link key={words} href="#help">
              {words}
            </Link>
          ))}
        </Stack>
      ),
      reason: 'All links look the same, so people learn it once.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {HELP.map((words, index) => (
            <span key={words} className={`docs-link-drawing docs-link-drawing--${LOOKS[index]}`}>
              {words}
            </span>
          ))}
        </Stack>
      ),
      reason: 'Blue, bold and gray: people have to try which words they can press.',
    },
    hasBox: true,
  },
  {
    do: {
      show: () => (
        <Paragraph>
          Your ticket is valid all day, on every bus and tram. <Link href="#ticket">Read about tickets</Link>.
        </Paragraph>
      ),
      reason: 'One link shows one way to go on.',
    },
    dont: {
      show: () => (
        <Paragraph>
          Your <Link href="#ticket">ticket</Link> is valid <Link href="#times">all day</Link>, on every{' '}
          <Link href="#bus">bus</Link> and <Link href="#tram">tram</Link>. Read about <Link href="#prices">prices</Link>.
        </Paragraph>
      ),
      reason: 'Five links are hard to read, and none looks important. Use one or two.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Link text': [
    {
      do: {
        show: () => <Link href="#hours">See when we are open</Link>,
        reason: 'It makes sense, even if you only read the link.',
      },
      dont: {
        show: () => <Link href="#here">Click here</Link>,
        reason: 'Many people jump from link to link. This says nothing.',
      },
    },
    {
      do: {
        show: () => (
          <Paragraph>
            You can send it back for 30 days. <Link href="#returns">Read about returns</Link>.
          </Paragraph>
        ),
        reason: 'The sentence is over before the link starts. That also works in other languages.',
      },
      dont: {
        show: () => (
          <Paragraph>
            If you read <Link href="#returns">our page about returns</Link> first, you can send it back for 30 days.
          </Paragraph>
        ),
        reason: 'The link breaks the sentence, and people leave before they know the answer.',
      },
    },
  ],
};
