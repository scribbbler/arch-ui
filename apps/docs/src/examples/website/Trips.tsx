import React from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { EmptyState } from '../../../../../packages/components/src/EmptyState';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressSteps } from '../../../../../packages/components/src/ProgressSteps';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Tag } from '../../../../../packages/components/src/Tag';
import { formatCount, formatDay, formatMinutes } from '../travel/format';
import { StayPicture } from '../travel/StayPicture';
import { getStay, getStop, type Stay } from '../travel/stays';
import type { TripSearch } from './SearchBar';
import { StayCard } from './StayCard';

export interface Trip {
  code: string;
  stay: Stay;
  search: TripSearch;
}

/** What people booked. The newest comes first. */
export function Trips({ trips, isNew }: { trips: Trip[]; isNew: boolean }) {
  return (
    <div className="travel-centered">
      <Box padding="spacing-0" paddingY="spacing-layout-edge">
        <Stack gap="spacing-layout-content-gap">
          <Stack gap="spacing-component-xs">
            <Heading size="large">{isNew ? 'You’re booked' : 'Trips'}</Heading>
            {isNew && <Paragraph size="large">Pack light. The code of the door is below.</Paragraph>}
          </Stack>
          {trips.length ? (
            trips.map(({ code, stay, search: { dates, guests } }) => (
              <Card key={code}>
                <Grid columns={{ base: 1, xlarge: 12 }} gap="spacing-component-lg">
                  <GridItem span={{ base: 1, xlarge: 5 }}>
                    <AspectRatioBox aspectRatio={3 / 2}>
                      <StayPicture stay={stay} />
                    </AspectRatioBox>
                  </GridItem>
                  <GridItem span={{ base: 1, xlarge: 7 }}>
                    <CardBody>
                      <Stack gap="spacing-component-lg">
                        <Stack gap="spacing-component-sm" align="start">
                          <Tag
                            variant="success"
                            icon={
                              <Icon size="sm">
                                <CheckCircleIcon filled />
                              </Icon>
                            }
                          >
                            Confirmed
                          </Tag>
                          <Heading level={2} size="small">
                            {stay.name}
                          </Heading>
                          <Paragraph color="color-text-subtle">
                            {dates.start && dates.end && `${formatDay(dates.start)} to ${formatDay(dates.end)}`},{' '}
                            {formatCount(Math.min(guests, stay.sleeps), 'guest')}. Booking {code}.
                          </Paragraph>
                        </Stack>
                        <ProgressSteps
                          orientation="vertical"
                          marker="dot"
                          currentStep={0}
                          steps={[
                            { label: 'Aldercross Central', description: 'A train leaves every hour, at 12 minutes past.' },
                            { label: `${getStop(stay.stop).name}, ${formatMinutes(getStop(stay.stop).minutes)} later`, description: stay.steps[0] },
                            { label: `${stay.walk} min walk`, description: `${stay.path}. The door opens from 15:00 with code 4816.` },
                          ]}
                        />
                      </Stack>
                    </CardBody>
                  </GridItem>
                </Grid>
              </Card>
            ))
          ) : (
            <EmptyState
              title="No trips yet"
              description="Book a stay, and your train, your walk and the code of the door show up here."
              action={
                <Button as="a" href="#/stays">
                  Find a stay
                </Button>
              }
            />
          )}
        </Stack>
      </Box>
    </div>
  );
}

export function Saved({ saved, onSave }: { saved: string[]; onSave: (id: string) => void }) {
  const list = saved.flatMap((id) => getStay(id) ?? []);
  return (
    <div className="travel-centered">
      <Box padding="spacing-0" paddingY="spacing-layout-edge">
        <Stack gap="spacing-layout-content-gap">
          <Heading size="large">Saved</Heading>
          {list.length ? (
            <Grid columns={{ base: 1, small: 2, xlarge: 4 }} gap="spacing-component-xl">
              {list.map((stay) => (
                <StayCard key={stay.id} stay={stay} isSaved onSave={onSave} level={2} />
              ))}
            </Grid>
          ) : (
            <EmptyState
              title="Nothing saved yet"
              description="Press the heart on a stay you like, and compare them here."
              action={
                <Button as="a" href="#/stays">
                  See all stays
                </Button>
              }
            />
          )}
        </Stack>
      </Box>
    </div>
  );
}
