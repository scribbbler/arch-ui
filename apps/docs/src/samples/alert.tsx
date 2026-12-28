/* The live examples on the page of Alert. */
import React, { useState } from 'react';
import { Alert, type AlertProps } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';
import ExamplePicture from '../components/ExamplePicture';

export const Declined = () => (
  <Alert
    variant="danger"
    title="Your card was declined"
    description="Use another card to finish your order."
    actionText="Use another card"
    onAction={nothing}
    secondaryActionText="Get help"
    onSecondaryAction={nothing}
  />
);

export const WithBadge = () => (
  <Alert
    illustration={<ExampleBadge name="gift" size={40} />}
    title="You can now share a folder"
    description="Open a folder and press Share."
    actionText="Try it"
    onAction={nothing}
  />
);

const TYPES = [
  { variant: 'info', badge: 'information', title: 'Version 2 is here', description: 'It opens faster.' },
  { variant: 'success', badge: 'success', title: 'Order placed', description: 'It arrives on Friday.' },
  { variant: 'warning', badge: 'warning', title: 'Plan ends soon', description: 'Renew it by May 2.' },
  { variant: 'danger', badge: 'error', title: 'Payment failed', description: 'Use another card.' },
] as const;

const showBadges = (emphasis: 'soft' | 'strong') => (
  <ExamplePicture label={`An info, a success, a warning and a danger alert, each with its own badge, in the ${emphasis} look`}>
    <Stack gap="spacing-component-small">
      {TYPES.map(({ badge, ...alert }) => (
        <Alert key={badge} {...alert} emphasis={emphasis} illustration={<ExampleBadge name={badge} size={40} />} />
      ))}
    </Stack>
  </ExamplePicture>
);

/** All types with the badge of their status. */
export const StatusBadges = [
  { name: 'Soft', sample: showBadges('soft') },
  { name: 'Strong', sample: showBadges('strong') },
];

/* In the table of types. A real alert would be read aloud. */
const inTable = (label: string, variant: AlertProps['variant'], title: string) => () => (
  <ExamplePicture label={label}>
    <Alert variant={variant} title={title} />
  </ExamplePicture>
);

export const Info = inTable('An info alert', 'info', 'Version 2 is here');
export const Success = inTable('A success alert', 'success', 'Order placed');
export const Warning = inTable('A warning alert', 'warning', 'Plan ends soon');
export const Danger = inTable('A danger alert', 'danger', 'Payment failed');

export const SoftAndStrong = () => (
  <>
    <Alert variant="success" title="Your order is placed" description="It arrives on Friday." />
    <Alert variant="success" emphasis="strong" title="Your order is placed" description="It arrives on Friday." />
  </>
);

/** News that people put away, and can bring back here. */
export function Closing(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(true);
  if (isOpen) {
    return (
      <Alert
        title="You can now share a folder"
        description="Open a folder and press Share."
        onClose={() => setIsOpen(false)}
      />
    );
  }
  return (
    <Inline>
      <Button kind="secondary" size="small" onClick={() => setIsOpen(true)}>
        Show the alert again
      </Button>
    </Inline>
  );
}

/** The alert is above the cards, and goes away when people choose another one. */
export function PayOrder({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [card, setCard] = useState('old');
  return (
    <Box
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack gap="spacing-component-large">
        <Label>Pay your order</Label>
        {card === 'old' && (
          <Alert
            variant="danger"
            title="Your card was declined"
            description="Use another card to finish your order."
            actionText="Use another card"
            onAction={() => setCard('new')}
          />
        )}
        <RadioGroup
          legend="Pay with"
          name={isNarrow ? 'card-narrow' : 'card-wide'}
          value={card}
          onChange={setCard}
        >
          <Radio value="old">Card ending in 4242</Radio>
          <Radio value="new">Card ending in 1881</Radio>
        </RadioGroup>
        <Inline>
          <Button fullWidth={isNarrow} disabled={card === 'old'}>
            Pay $45
          </Button>
        </Inline>
      </Stack>
    </Box>
  );
}
