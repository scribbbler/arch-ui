import React, { useRef, useState } from 'react';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { CheckboxGroup } from '../../../../../packages/components/src/CheckboxGroup';
import { CheckboxV2 } from '../../../../../packages/components/src/CheckboxV2';
import { Dialog } from '../../../../../packages/components/src/Dialog';
import { FormControl, FormCounter, FormErrorMessage, FormHelperText, FormLabel } from '../../../../../packages/components/src/FormControl';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Input } from '../../../../../packages/components/src/Input';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Select } from '../../../../../packages/components/src/Select';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { Textarea } from '../../../../../packages/components/src/Textarea';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import { facilities } from '../travel/facilities';
import { StayPicture } from '../travel/StayPicture';
import type { Facility, Stay } from '../travel/stays';

const LONGEST_TEXT = 240;

export interface StaySettingsProps {
  stays: Stay[];
  onSave: (stay: Stay) => void;
}

/** A form for one stay at a time. It checks what people type, and asks before it drops changes. */
export function StaySettings({ stays, onSave }: StaySettingsProps) {
  const [draft, setDraft] = useState(stays[0]);
  const [price, setPrice] = useState(String(draft.price));
  const [isOpen, setIsOpen] = useState(true);
  const [isAsked, setIsAsked] = useState(false);
  const [next, setNext] = useState<Stay>();
  const nameRef = useRef<HTMLInputElement>(null);
  const priceRef = useRef<HTMLInputElement>(null);

  const saved = stays.find(({ id }) => id === draft.id) ?? draft;
  const isChanged = JSON.stringify(saved) !== JSON.stringify(draft) || price !== String(saved.price);
  const amount = Number(price);
  const hasName = draft.name.trim() !== '';
  const hasPrice = Number.isInteger(amount) && amount >= 40 && amount <= 500;

  const load = (stay: Stay) => {
    setDraft(stay);
    setPrice(String(stay.price));
    setIsAsked(false);
  };
  const choose = (id: string) => {
    const stay = stays.find((item) => item.id === id);
    if (!stay) return;
    if (isChanged) setNext(stay);
    else load(stay);
  };
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setIsAsked(true);
    if (!hasName) return nameRef.current?.focus();
    if (!hasPrice) return priceRef.current?.focus();
    const stay = { ...draft, name: draft.name.trim(), price: amount };
    onSave(stay);
    load(stay);
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <Grid columns={{ base: 1, xlarge: 3 }} gap="spacing-component-large" align="start">
        <Card>
          <AspectRatioBox aspectRatio={3 / 2}>
            <StayPicture stay={saved} />
          </AspectRatioBox>
          <CardBody>
            <FormControl>
              <FormLabel>Stay</FormLabel>
              <Select value={draft.id} onChange={(event) => choose(event.target.value)}>
                {stays.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Select>
            </FormControl>
            <Stack gap="spacing-component-small">
              <Toggle fullWidth labelPlacement="start" checked={isOpen} onChange={(event) => setIsOpen(event.target.checked)}>
                Open for bookings
              </Toggle>
              <Paragraph size="small" color="color-text-subtle">
                {isOpen ? 'Guests can find and book it.' : 'Hidden from guests. Bookings you have stay as they are.'}
              </Paragraph>
            </Stack>
          </CardBody>
        </Card>

        <GridItem span={{ base: 1, xlarge: 2 }}>
          <Card>
            <CardBody>
              <Stack gap="spacing-component-small">
                <div>
                  <FormControl required invalid={isAsked && !hasName}>
                    <FormLabel>Name</FormLabel>
                    <Input ref={nameRef} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} autoComplete="off" />
                    <FormErrorMessage>Give your stay a name.</FormErrorMessage>
                  </FormControl>
                  <FormControl invalid={draft.text.length > LONGEST_TEXT}>
                    <FormLabel endContent={<FormCounter count={draft.text.length} max={LONGEST_TEXT} />}>Description</FormLabel>
                    <Textarea rows={3} value={draft.text} onChange={(event) => setDraft({ ...draft, text: event.target.value })} />
                    <FormErrorMessage>Keep it under {LONGEST_TEXT} letters.</FormErrorMessage>
                  </FormControl>
                </div>
                <Grid columns={{ base: 1, small: 2 }} colGap="spacing-component-large">
                  <FormControl required invalid={isAsked && !hasPrice}>
                    <FormLabel>Price per night, in euros</FormLabel>
                    <Input ref={priceRef} inputMode="numeric" value={price} onChange={(event) => setPrice(event.target.value)} autoComplete="off" />
                    <FormHelperText>Cleaning is extra.</FormHelperText>
                    <FormErrorMessage>Write a whole number from 40 to 500.</FormErrorMessage>
                  </FormControl>
                  <FormControl>
                    <FormLabel>Maximum guests</FormLabel>
                    <Stepper fullWidth aria-label="Maximum guests" value={draft.sleeps} min={1} max={6} onChange={(sleeps) => setDraft({ ...draft, sleeps })} />
                  </FormControl>
                </Grid>
                <Stack gap="spacing-component-xlarge">
                  <CheckboxGroup
                    legend="Facilities"
                    direction="horizontal"
                    value={draft.facilities}
                    onChange={(value) => setDraft({ ...draft, facilities: (Object.keys(facilities) as Facility[]).filter((id) => value.includes(id)) })}
                  >
                    {Object.entries(facilities).map(([id, { name }]) => (
                      <CheckboxV2 key={id} value={id} label={name} />
                    ))}
                  </CheckboxGroup>
                  <Inline gap="spacing-component-small">
                    <Button type="submit" disabled={!isChanged || draft.text.length > LONGEST_TEXT}>
                      Save changes
                    </Button>
                    <Button kind="tertiary" disabled={!isChanged} onClick={() => load(saved)}>
                      Discard
                    </Button>
                    <div role="status">
                      {isChanged && (
                        <Paragraph as="span" size="small" color="color-text-subtle">
                          Not saved yet
                        </Paragraph>
                      )}
                    </div>
                  </Inline>
                </Stack>
              </Stack>
            </CardBody>
          </Card>
        </GridItem>
      </Grid>
      <Dialog
        isOpen={next !== undefined}
        onClose={() => setNext(undefined)}
        onConfirm={() => {
          if (next) load(next);
          setNext(undefined);
        }}
        title="Discard your changes?"
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        size="small"
      >
        You changed {saved.name} and didn’t save it.
      </Dialog>
    </form>
  );
}
