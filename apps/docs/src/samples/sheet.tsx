/* The live examples on the page of Sheet. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { OverlayCloseButton } from '../../../../packages/components/src/OverlayCloseButton';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Sheet, type SheetProps } from '../../../../packages/components/src/Sheet';
import { Stack } from '../../../../packages/components/src/Stack';
import { OpenSample } from '../components/Samples';

const shops = Array.from({ length: 12 }, (_, index) => (
  <ListItem key={index}>
    <ListItemLabel description={`${index + 2} minutes on foot`}>{`Shop ${index + 1}`}</ListItemLabel>
  </ListItem>
));

/** People pull it up for more, and can use the page above it. */
export const NearYou = ({ size, label = 'Shops near you' }: { size?: 'small'; label?: string }) => (
  <OpenSample label={label} size={size}>
    {(isOpen, close) => (
      <Sheet isOpen={isOpen} onClose={close} title="Shops near you" heights={['small', 'medium', 'large']} closeOnSwipe isBlocking={false}>
        <List>{shops}</List>
      </Sheet>
    )}
  </OpenSample>
);

const ORDERS = ['Newest', 'Name', 'Size'];

/** As high as three choices. */
export function SortFiles({ size, wideLayout, label = 'Sort files' }: { size?: 'small'; wideLayout?: SheetProps['wideLayout']; label?: string }): React.ReactElement {
  const [order, setOrder] = useState('Newest');
  return (
    <OpenSample label={label} size={size}>
      {(isOpen, close) => (
        <Sheet isOpen={isOpen} onClose={close} title="Sort files" wideLayout={wideLayout}>
          <RadioGroup legend="First in the list" name="sheet-order" value={order} onChange={setOrder}>
            {ORDERS.map((each) => (
              <Radio key={each} value={each}>
                {each}
              </Radio>
            ))}
          </RadioGroup>
        </Sheet>
      )}
    </OpenSample>
  );
}

const STEPS = [
  ['Which size?', 'Small, medium or large.'],
  ['Which day?', 'Tuesday or Friday.'],
  ['Is this right?', 'One medium box, on Friday at ten.'],
];

export function SendPackage({ size, label = 'Send a package' }: { size?: 'small'; label?: string }): React.ReactElement {
  const [step, setStep] = useState(1);
  const [title, text] = STEPS[step - 1];
  return (
    <OpenSample label={label} size={size}>
      {(isOpen, hide) => {
        const close = () => {
          hide();
          setStep(1);
        };
        return (
          <Sheet
            isOpen={isOpen}
            onClose={close}
            title={title}
            step={step}
            stepCount={STEPS.length}
            onBack={step > 1 ? () => setStep(step - 1) : undefined}
            wideLayout="center"
            footer={<Button onClick={() => (step < STEPS.length ? setStep(step + 1) : close())}>{step < STEPS.length ? 'Next' : 'Place order'}</Button>}
          >
            {text}
          </Sheet>
        );
      }}
    </OpenSample>
  );
}

export const AllShops = () => (
  <OpenSample label="All shops">
    {(isOpen, close) => (
      <Sheet isOpen={isOpen} onClose={close} title="All shops" heights={['medium', 'full']} closeOnSwipe>
        Pull it up to fill the screen.
      </Sheet>
    )}
  </OpenSample>
);

/** An address in a sheet. It asks before a change gets lost, and the page shows the new one. */
export function ChangeAddress(): React.ReactElement {
  const [saved, setSaved] = useState('12 Lake Road');
  const [address, setAddress] = useState(saved);
  return (
    <Stack gap="spacing-component-large">
      <Paragraph>We bring your order to {saved}.</Paragraph>
      <Inline>
        <OpenSample label="Change address">
          {(isOpen, hide) => {
            const close = () => {
              hide();
              setAddress(saved);
            };
            const save = () => {
              hide();
              setSaved(address.trim() || saved);
              setAddress(address.trim() || saved);
            };
            return (
              <Sheet
                isOpen={isOpen}
                onClose={close}
                title="Change address"
                wideLayout="center"
                hasUnsavedChanges={address !== saved}
                footer={
                  <>
                    <OverlayCloseButton />
                    <Button onClick={save}>Save address</Button>
                  </>
                }
              >
                <FormControl>
                  <FormLabel>Street and number</FormLabel>
                  <Input value={address} onChange={(event) => setAddress(event.target.value)} />
                </FormControl>
              </Sheet>
            );
          }}
        </OpenSample>
      </Inline>
    </Stack>
  );
}
