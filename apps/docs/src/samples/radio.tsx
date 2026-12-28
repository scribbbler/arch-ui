/* The live examples on the page of Radio. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Radio, type RadioProps } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { RadioV2 } from '../../../../packages/components/src/RadioV2';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

interface BoxSizeProps {
  /** No other set on the page has it. */
  name: string;
  /** The one that is picked at first. Without it, none is. */
  start?: string;
  required?: boolean;
  /** Shows until people pick a size. */
  errorMessage?: string;
}

export function BoxSize({ name, start = '', required, errorMessage }: BoxSizeProps): React.ReactElement {
  const [size, setSize] = useState(start);
  return (
    <RadioGroup
      legend="Size of the box"
      name={name}
      value={size}
      onChange={setSize}
      required={required}
      errorMessage={size ? undefined : errorMessage}
    >
      <Radio value="s">Small</Radio>
      <Radio value="m">Medium</Radio>
      <Radio value="l">Large</Radio>
    </RadioGroup>
  );
}

const state = (name: string, props: Partial<RadioProps> = {}) => ({
  name,
  sample: (
    <Radio name={`radio-state-${name}`} value={name} {...props}>
      By train
    </Radio>
  ),
});

export function RadioStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={3}
      items={[
        state('Enabled'),
        state('Selected', { defaultChecked: true }),
        state('Error', { error: true }),
        state('Error, selected', { error: true, defaultChecked: true }),
        state('Disabled', { disabled: true }),
        state('Disabled, selected', { disabled: true, defaultChecked: true }),
      ]}
    />
  );
}

/** People pick how a package travels, and then go on. */
function Delivery({ name, isNarrow = false }: { name: string; isNarrow?: boolean }): React.ReactElement {
  const [speed, setSpeed] = useState('standard');
  const [message, setMessage] = useState('');
  return (
    <Stack gap="spacing-component-xlarge">
      <RadioGroup
        legend="How fast do you need it?"
        name={name}
        value={speed}
        onChange={(next) => {
          setSpeed(next);
          setMessage('');
        }}
      >
        <RadioV2 value="standard" label="Standard" description="Thursday or Friday. Free." />
        <RadioV2 value="express" label="Express" description="Tomorrow before noon. €9." />
        <RadioV2 value="shop" label="Pick up in the shop" description="Today from 4 pm. Free." />
      </RadioGroup>
      <Inline gap="spacing-component-large">
        <Button
          fullWidth={isNarrow}
          onClick={() => setMessage(speed === 'express' ? 'Next step: pay €9.' : 'Next step: nothing to pay.')}
        >
          Continue
        </Button>
        <div role="status">
          <Paragraph size="small">
            {message}
        </Paragraph>
        </div>
      </Inline>
    </Stack>
  );
}

export const NarrowDelivery = () => (
  <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
    <Delivery name="delivery-narrow" isNarrow />
  </Box>
);

export const WideDelivery = () => <Delivery name="delivery-wide" />;
