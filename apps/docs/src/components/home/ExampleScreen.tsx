import React, { useState } from 'react';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { Alert } from '../../../../../packages/components/src/Alert';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Rating } from '../../../../../packages/components/src/Rating';
import { SegmentedControl } from '../../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Stepper } from '../../../../../packages/components/src/Stepper';
import { Tag } from '../../../../../packages/components/src/Tag';
import { Toggle } from '../../../../../packages/components/src/Toggle';
import business from '../../examples/travel/business.json';
import { StayPicture } from '../../examples/travel/StayPicture';
import { getStay, type Stay } from '../../examples/travel/stays';

const STAYS = [2, 3, 7].map((nights) => ({ id: String(nights), label: String(nights) }));
const stay = getStay('orchard-cabin') as Stay;
const BREAKFAST = 12;

/** One screen of the travel business from the examples. Everything on it works, but nothing is sent. */
export default function ExampleScreen(): React.ReactElement {
  const [nights, setNights] = useState('3');
  const [guests, setGuests] = useState(2);
  const [hasBreakfast, setHasBreakfast] = useState(true);
  const [isSaved, setIsSaved] = useState(true);
  const [isBooked, setIsBooked] = useState(false);
  const total = Number(nights) * (stay.price + (hasBreakfast ? BREAKFAST * guests : 0));
  /* A change after booking starts a new one. */
  const change =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      setIsBooked(false);
    };
  return (
    <Box
      background="color-background-default"
      border="color-border-default"
      radius="radius-component-large"
      shadow="shadow-component-medium"
      padding={{ base: 'spacing-component-large', large: 'spacing-component-xlarge' }}
    >
      <Stack gap="spacing-component-large">
        <Inline gap="spacing-component-medium" justify="space-between" align="center">
          <Label as="p" size="large">
            {business.name}
          </Label>
          <Avatar name="Ada Reed" size="small" />
        </Inline>
        <Grid columns={{ base: 1, large: 2 }} gap="spacing-component-xlarge">
          <GridItem>
            <Card>
              <Box position="relative">
                <AspectRatioBox aspectRatio={3 / 2}>
                  <StayPicture stay={stay} />
                </AspectRatioBox>
                <Box position="absolute" top="spacing-component-medium" end="spacing-component-medium">
                  <Button
                    kind="secondary"
                    shape="circle"
                    size="small"
                    hasBackground
                    isSelected={isSaved}
                    aria-label={`Save ${stay.name}`}
                    onClick={() => setIsSaved(!isSaved)}
                  >
                    <FavoriteIcon filled={isSaved} />
                  </Button>
                </Box>
              </Box>
              <CardBody>
                <Stack gap="spacing-component-small">
                  <Inline justify="space-between" gap="spacing-component-small">
                    <Heading level={3} size="xsmall">
                      {stay.name}
                    </Heading>
                    <Rating isCompact value={stay.rating} size="small" />
                  </Inline>
                  <Paragraph size="small" color="color-text-subtle">
                    A wooden cabin between old apple trees.
                  </Paragraph>
                  <Inline gap="spacing-component-small">
                    <Tag icon={<DirectionsWalkIcon size={16} />}>{stay.walk} min walk</Tag>
                    <Tag>Sleeps {stay.sleeps}</Tag>
                  </Inline>
                </Stack>
              </CardBody>
            </Card>
          </GridItem>
          <GridItem>
            <Stack gap="spacing-component-large">
              <Stack gap="spacing-component-small">
                <Label as="p">Nights</Label>
                <SegmentedControl
                  aria-label="Nights"
                  options={STAYS}
                  activeId={nights}
                  onChange={change(setNights)}
                  fullWidth
                />
              </Stack>
              <Inline gap="spacing-component-medium" justify="space-between" align="center">
                <Label as="p">Guests</Label>
                <Stepper
                  aria-label="Guests"
                  size="small"
                  min={1}
                  max={stay.sleeps}
                  value={guests}
                  onChange={change(setGuests)}
                />
              </Inline>
              <Toggle
                checked={hasBreakfast}
                onChange={(event) => change(setHasBreakfast)(event.target.checked)}
                labelPlacement="start"
                fullWidth
              >
                Breakfast, €{BREAKFAST} each
              </Toggle>
              <Stack gap="spacing-component-small">
                <Inline gap="spacing-component-medium" justify="space-between">
                  <Paragraph color="color-text-subtle">
                    €{stay.price} × {nights} nights
                  </Paragraph>
                  <Paragraph color="color-text-subtle">€{stay.price * Number(nights)}</Paragraph>
                </Inline>
                {hasBreakfast && (
                  <Inline gap="spacing-component-medium" justify="space-between">
                    <Paragraph color="color-text-subtle">Breakfast</Paragraph>
                    <Paragraph color="color-text-subtle">€{BREAKFAST * guests * Number(nights)}</Paragraph>
                  </Inline>
                )}
              </Stack>
              <Inline gap="spacing-component-medium" justify="space-between">
                <Label as="p" size="large">
                  Total
                </Label>
                <Label as="p" size="large">
                  €{total}
                </Label>
              </Inline>
              <Button fullWidth onClick={() => setIsBooked(true)}>
                Book {nights} nights
              </Button>
              {isBooked && (
                <Alert variant="success" title="Booked" description="This is an example, so nothing is sent." />
              )}
            </Stack>
          </GridItem>
        </Grid>
      </Stack>
    </Box>
  );
}
