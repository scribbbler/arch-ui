import React, { useState } from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { ImageIcon } from '@superuikit/icons/ImageIcon';
import { Accordion } from '../../../../../packages/components/src/Accordion';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Box } from '../../../../../packages/components/src/Box';
import { Breadcrumbs } from '../../../../../packages/components/src/Breadcrumbs';
import { Button } from '../../../../../packages/components/src/Button';
import { ButtonDock } from '../../../../../packages/components/src/ButtonDock';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Carousel } from '../../../../../packages/components/src/Carousel';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { ProgressSteps } from '../../../../../packages/components/src/ProgressSteps';
import { MapMarker } from '../../../../../packages/components/src/MapMarker';
import { Modal, ModalBody, ModalHeader } from '../../../../../packages/components/src/Modal';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Rating } from '../../../../../packages/components/src/Rating';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { Sheet } from '../../../../../packages/components/src/Sheet';
import { Stack } from '../../../../../packages/components/src/Stack';
import { facilities } from '../travel/facilities';
import { formatMinutes, formatPrice } from '../travel/format';
import { getDoor, walks } from '../travel/maps';
import { reviews } from '../travel/reviews';
import { ROOMS, StayPicture } from '../travel/StayPicture';
import { getStop, type Stay } from '../travel/stays';
import { VillageMap } from '../travel/VillageMap';
import { BookingBox, type BookingBoxProps } from './BookingBox';

export interface StayPageProps extends BookingBoxProps {
  stay: Stay;
  isSaved: boolean;
  onSave: (id: string) => void;
}

const rules = [
  { title: 'Check-in and check-out', content: 'Come from 15:00, with the code of the door. Leave before 11:00.' },
  { title: 'Cancellation', content: 'Free up to 7 days before. After that you pay the first night.' },
  { title: 'House rules', content: 'No smoking inside. Quiet after 22:00. Take your trash to the bins at the station.' },
];

/** All pictures next to each other, to swipe or step through. */
const Pictures = ({ stay, itemSize }: { stay: Stay; itemSize: 'full' | 'large' }) => (
  <Carousel label={`Pictures of ${stay.name}`} itemSize={itemSize}>
    {ROOMS.map(({ room, name }) => (
      <Stack key={room} gap="spacing-component-sm">
        <AspectRatioBox aspectRatio={3 / 2}>
          <StayPicture stay={stay} room={room} label={`${stay.name}: ${name.toLowerCase()}`} />
        </AspectRatioBox>
        <Label size="small">{name}</Label>
      </Stack>
    ))}
  </Carousel>
);

export function StayPage({ stay, isSaved, onSave, ...booking }: StayPageProps) {
  const [open, setOpen] = useState<'pictures' | 'booking' | ''>('');
  const stop = getStop(stay.stop);
  const box = <BookingBox stay={stay} {...booking} />;

  return (
    <div className="travel-centered">
      <Box padding="spacing-0" paddingY="spacing-layout-content-gap">
        <Stack gap="spacing-layout-content-gap">
          <Breadcrumbs items={[{ label: 'Stays', href: '#/stays' }, { label: stay.name }]} />
          <Inline justify="space-between" align="end" gap="spacing-component-lg">
            <Stack gap="spacing-component-sm">
              <Heading size="large">{stay.name}</Heading>
              <Inline gap="spacing-component-md">
                <Rating isCompact value={stay.rating} reviewCount={stay.reviews} />
                <Paragraph as="span" color="color-text-subtle">
                  {stay.kind} in {stop.name}
                </Paragraph>
              </Inline>
            </Stack>
            <Button kind="secondary" size="compact" isSelected={isSaved} startEnhancer={<FavoriteIcon filled={isSaved} />} onClick={() => onSave(stay.id)}>
              {isSaved ? 'Saved' : 'Save'}
            </Button>
          </Inline>

          <Grid>
            <GridItem hide={{ base: false, medium: true }}>
              <Pictures stay={stay} itemSize="full" />
            </GridItem>
            <GridItem hide={{ base: true, medium: false }}>
              <Box position="relative">
                <Grid columns={4} gap="spacing-component-sm">
                  <GridItem span={3}>
                    <AspectRatioBox aspectRatio={2.31}>
                      <StayPicture stay={stay} label={`${stay.name} from the outside`} />
                    </AspectRatioBox>
                  </GridItem>
                  <Stack gap="spacing-component-sm" justify="space-between">
                    {ROOMS.slice(1).map(({ room, name }) => (
                      <AspectRatioBox key={room} aspectRatio={2.4}>
                        <StayPicture stay={stay} room={room} label={name} />
                      </AspectRatioBox>
                    ))}
                  </Stack>
                </Grid>
                <Box position="absolute" bottom="spacing-component-md" end="spacing-component-md">
                  <Button kind="secondary" size="compact" hasBackground startEnhancer={<ImageIcon />} onClick={() => setOpen('pictures')}>
                    See all pictures
                  </Button>
                </Box>
              </Box>
            </GridItem>
          </Grid>

          <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-layout-section-gap" align="start">
            <GridItem span={{ base: 1, xlarge: 8 }}>
              <Stack gap="spacing-layout-section-gap">
                <Stack gap="spacing-component-lg">
                  <SectionHeading title={`${stay.walk} minutes on foot, sleeps ${stay.sleeps}`} description={`${stay.beds}. ${stay.path} from the platform.`} />
                  <Paragraph size="large">{stay.text}</Paragraph>
                  <Inline gap="spacing-component-md">
                    <Avatar name={stay.host} size="small" />
                    <Paragraph as="span">{stay.host} is your host</Paragraph>
                  </Inline>
                </Stack>

                <Stack as="section" aria-labelledby="facilities" gap="spacing-component-lg">
                  <SectionHeading titleId="facilities" title="Facilities" size="small" />
                  <Grid as="ul" className="travel-plain-list" columns={{ base: 2, medium: 3 }} gap="spacing-component-lg">
                    {stay.facilities.map((id) => (
                      <Inline as="li" key={id} gap="spacing-component-sm" wrap={false}>
                        <Icon size="lg">{facilities[id].icon}</Icon>
                        <Paragraph as="span">{facilities[id].name}</Paragraph>
                      </Inline>
                    ))}
                  </Grid>
                </Stack>

                <Stack as="section" aria-labelledby="route" gap="spacing-component-lg">
                  <SectionHeading
                    titleId="route"
                    title="Route from the station"
                    size="small"
                    description={`${stop.name} is ${formatMinutes(stop.minutes)} from Aldercross Central.`}
                  />
                  <Grid columns={{ base: 1, medium: 3 }} gap="spacing-component-xl" align="center">
                    <GridItem span={{ base: 1, medium: 2 }}>
                      <AspectRatioBox aspectRatio={3 / 2}>
                        <VillageMap
                          stop={stay.stop}
                          label={`Map of ${stop.name}`}
                          walk={walks[stay.id]}
                          walkLabel={`Walk to ${stay.name}, ${stay.walk} minutes`}
                          center={getDoor(stay.id)}
                        >
                          {(place) => <MapMarker hasOutline label={stay.name} position={place(getDoor(stay.id))} />}
                        </VillageMap>
                      </AspectRatioBox>
                    </GridItem>
                    <ProgressSteps orientation="vertical" marker="dot" currentStep={0} steps={stay.steps.map((label) => ({ label }))} />
                  </Grid>
                </Stack>

                <Stack as="section" aria-labelledby="reviews" gap="spacing-component-lg">
                  <SectionHeading titleId="reviews" title="Reviews" size="small" description={`${stay.rating} out of 5, from ${stay.reviews} guests`} />
                  <Grid columns={{ base: 1, medium: reviews[stay.id].length }} gap="spacing-component-lg">
                    {reviews[stay.id].map(({ name, month, rating, text }) => (
                      <Card key={name}>
                        <CardBody>
                          <Stack gap="spacing-component-md">
                            <Inline justify="space-between">
                              <Label>{name}</Label>
                              <Paragraph as="span" size="small" color="color-text-subtle">
                                {month}
                              </Paragraph>
                            </Inline>
                            <Rating readOnly size="sm" value={rating} />
                            <Paragraph>{text}</Paragraph>
                          </Stack>
                        </CardBody>
                      </Card>
                    ))}
                  </Grid>
                </Stack>

                <Stack as="section" aria-labelledby="rules" gap="spacing-component-lg">
                  <SectionHeading titleId="rules" title="Good to know" size="small" />
                  <Accordion items={rules} defaultExpanded={[0]} allowMultiple />
                </Stack>
              </Stack>
            </GridItem>
            <GridItem span={4} hide={{ base: true, xlarge: false }} className="travel-sticky">
              <Card>
                <CardBody>{box}</CardBody>
              </Card>
            </GridItem>
          </Grid>
        </Stack>

        <Grid>
          <GridItem hide={{ base: false, xlarge: true }}>
            <ButtonDock
              position="fixed"
              note={<Label>{formatPrice(stay.price)} a night</Label>}
              primaryAction={
                <Button fullWidth onClick={() => setOpen('booking')}>
                  Choose dates
                </Button>
              }
            />
          </GridItem>
        </Grid>
        <Sheet isOpen={open === 'booking'} onClose={() => setOpen('')} title={stay.name} heights={['large']}>
          {box}
        </Sheet>
        <Modal isOpen={open === 'pictures'} onClose={() => setOpen('')} size="xl">
          <ModalHeader onClose={() => setOpen('')}>Pictures</ModalHeader>
          <ModalBody>
            <Pictures stay={stay} itemSize="full" />
          </ModalBody>
        </Modal>
      </Box>
    </div>
  );
}
