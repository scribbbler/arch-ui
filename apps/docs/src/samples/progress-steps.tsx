/* The live examples on the page of Progress steps. */
import React, { useRef, useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { ProgressSteps, type ProgressStepsProps } from '../../../../packages/components/src/ProgressSteps';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Stack } from '../../../../packages/components/src/Stack';
import ExamplePicture from '../components/ExamplePicture';
import { NamedSamples } from '../components/Samples';

const names = (...labels: string[]) => labels.map((label) => ({ label }));

const TWO = names('Address', 'Payment');
const THREE = names('Address', 'Delivery', 'Payment');

const small = (label: string, props: Partial<ProgressStepsProps>) => (
  <ExamplePicture label={label}>
    <ProgressSteps aria-label="Order" currentStep={1} steps={TWO} {...props} />
  </ExamplePicture>
);

export const Horizontal = () => small('Two steps next to each other', {});
export const Vertical = () => small('Two steps under each other', { orientation: 'vertical' });
export const Dot = () => small('Two steps with dots', { marker: 'dot' });

export const OrderSteps = () => <ProgressSteps aria-label="Order" currentStep={1} steps={THREE} />;
export const Parcel = () => (
  <ProgressSteps
    aria-label="Your parcel"
    marker="dot"
    currentStep={2}
    steps={names('Ordered', 'Packed', 'Sent', 'Arrived')}
  />
);

export function GiftOrder(): React.ReactElement {
  const [step, setStep] = useState(0);
  const next = (words: string) => (
    <Button size="small" onClick={() => setStep(step + 1)}>
      {words}
    </Button>
  );
  return (
    <ProgressSteps
      aria-label="Gift order"
      orientation="vertical"
      currentStep={step}
      steps={[
        { label: 'Choose a delivery', content: next('At home') },
        { label: 'Write a gift card', isOptional: true, content: next('Skip') },
        { label: 'Pay', content: next('Pay $45') },
      ]}
    />
  );
}

export const Failed = () => (
  <ProgressSteps
    aria-label="New account"
    currentStep={2}
    steps={[{ label: 'Account' }, { label: 'Address', hasError: true, description: 'Add a zip code' }, { label: 'Payment' }]}
  />
);

const alone = (name: string, label: string, currentStep: number, hasError = false) => ({
  name,
  sample: <ProgressSteps aria-label={name} currentStep={currentStep} steps={[{ label, hasError }]} />,
});

export const StepStates = () => (
  <NamedSamples items={[alone('Done', 'Address', 1), alone('Current', 'Delivery', 0), alone('Coming', 'Payment', -1), alone('Failed', 'Payment', 0, true)]} />
);

/** An order in three steps. The heading of the new step gets the focus. */
export function Checkout({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [step, setStep] = useState(0);
  const [delivery, setDelivery] = useState('home');
  const heading = useRef<HTMLHeadingElement>(null);
  const goTo = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  };
  const forms = [
    <FormControl key="address">
      <FormLabel>Street and number</FormLabel>
      <Input defaultValue="8 Canal Street" />
    </FormControl>,
    <RadioGroup key="delivery" legend="Where to?" name={`delivery-${isNarrow}`} value={delivery} onChange={setDelivery}>
      <Radio value="home">At home</Radio>
      <Radio value="shop">In the shop</Radio>
    </RadioGroup>,
    <FormControl key="payment">
      <FormLabel>Gift code</FormLabel>
      <Input defaultValue="THANKS-2026" />
    </FormControl>,
  ];
  const isLast = step === THREE.length - 1;
  const form = step < THREE.length && (
    <Stack gap="spacing-component-large">
      {forms[step]}
      <Inline gap="spacing-component-small">
        <Button size={isNarrow ? 'medium' : 'small'} onClick={() => goTo(step + 1)}>
          {isLast ? 'Pay $45' : 'Next'}
        </Button>
        {step > 0 && (
          <Button size={isNarrow ? 'medium' : 'small'} kind="secondary" onClick={() => goTo(step - 1)}>
            Back
          </Button>
        )}
      </Inline>
    </Stack>
  );
  const isPaid = step === THREE.length;
  const page = (
    <Stack gap="spacing-component-xlarge">
      {!isNarrow && <ProgressSteps aria-label="Order" currentStep={step} steps={THREE} />}
      <Heading ref={heading} level={4} size="small" tabIndex={-1}>
        {isPaid ? 'Your order is on its way' : THREE[step].label}
      </Heading>
      {isNarrow ? (
        <ProgressSteps
          aria-label="Order"
          orientation="vertical"
          currentStep={step}
          steps={THREE.map((one, index) => ({ ...one, content: index === step ? form : undefined }))}
        />
      ) : (
        form
      )}
      {isPaid && (
        <Inline>
          <Button kind="secondary" size="small" onClick={() => goTo(0)}>
            Start again
          </Button>
        </Inline>
      )}
    </Stack>
  );
  if (!isNarrow) return page;
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      {page}
    </Box>
  );
}
