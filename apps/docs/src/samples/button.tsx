/* The live examples on the page of Button. */
import React, { useState } from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Divider } from '../../../../packages/components/src/Divider';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
import { NamedSamples } from '../components/Samples';

/** The one on top: a small form with its three buttons. */
export function MessageForm(): React.ReactElement {
  return (
    <Stack>
      <FormControl>
        <FormLabel>To</FormLabel>
        <Input type="email" defaultValue="omar@example.com" />
      </FormControl>
      <FormControl>
        <FormLabel>Message</FormLabel>
        <Textarea rows={2} defaultValue="The new price list is ready. Can you look at it today?" />
      </FormControl>
      <Stack direction={{ base: 'column', medium: 'row' }} gap="spacing-component-small">
        <Button>Send message</Button>
        <Button kind="secondary">Save draft</Button>
        <Button kind="tertiary">Cancel</Button>
      </Stack>
    </Stack>
  );
}

export function ButtonStates(): React.ReactElement {
  return (
    <NamedSamples
      items={[
        { name: 'Enabled', sample: <Button>Save changes</Button> },
        { name: 'Disabled', sample: <Button disabled>Save changes</Button> },
        {
          name: 'Loading',
          sample: (
            <Button isLoading loadingText="Saving…">
              Save changes
            </Button>
          ),
        },
        {
          name: 'Selected',
          sample: (
            <Button kind="tertiary" isSelected>
              Bold text
            </Button>
          ),
        },
      ]}
    />
  );
}

export function EmailToggle(): React.ReactElement {
  const [isOn, setIsOn] = useState(true);
  return (
    <Button kind="tertiary" isSelected={isOn} onClick={() => setIsOn((on) => !on)}>
      Email me
    </Button>
  );
}

export function PhotoButtons(): React.ReactElement {
  return (
    <>
      <Button hasBackground>Share photo</Button>
      <Button hasBackground kind="tertiary">
        See all photos
      </Button>
      <Button
        hasBackground
        kind="tertiary"
        shape="circle"
        startEnhancer={<FavoriteIcon />}
        aria-label="Add to favorites"
      />
    </>
  );
}

const LINES = [
  { name: 'Website text, 6 hours', price: '€300' },
  { name: 'Photos, 2 hours', price: '€120' },
];

function InvoiceLines(): React.ReactElement {
  return (
    <Stack gap="spacing-component-medium">
      {LINES.map(({ name, price }) => (
        <Inline key={name} justify="space-between" gap="spacing-component-medium" wrap={false}>
          <Paragraph size="small">{name}</Paragraph>
          <Paragraph size="small">{price}</Paragraph>
        </Inline>
      ))}
      <Divider />
      <Inline justify="space-between" gap="spacing-component-medium" wrap={false}>
        <Label>Total</Label>
        <Label>€420</Label>
      </Inline>
    </Stack>
  );
}

const InvoiceTitle = () => (
  <Stack gap="spacing-component-xsmall">
    <Label size="large">Invoice 1042</Label>
    <Paragraph size="small" color="color-text-subtle">
      For Omar Haddad, due on March 31
    </Paragraph>
  </Stack>
);

/** An invoice on a phone: the buttons fill the width, the main one first. */
export function NarrowInvoice(): React.ReactElement {
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-xlarge">
        <InvoiceTitle />
        <InvoiceLines />
        <Stack gap="spacing-component-small">
          <Button fullWidth endEnhancer={<ArrowForwardIcon />}>
            Review and send
          </Button>
          <Button fullWidth kind="secondary">
            Save draft
          </Button>
          <Button fullWidth kind="tertiary">
            Cancel
          </Button>
        </Stack>
      </Stack>
    </Box>
  );
}

/** The same invoice on a wide screen: the buttons keep their own width, at the end of the title. */
export function WideInvoice(): React.ReactElement {
  return (
    <Stack gap="spacing-component-xlarge">
      <Inline justify="space-between" gap="spacing-component-large">
        <InvoiceTitle />
        <Inline gap="spacing-component-small">
          <Button kind="tertiary">Cancel</Button>
          <Button kind="secondary">Save draft</Button>
          <Button endEnhancer={<ArrowForwardIcon />}>Review and send</Button>
        </Inline>
      </Inline>
      <InvoiceLines />
    </Stack>
  );
}
