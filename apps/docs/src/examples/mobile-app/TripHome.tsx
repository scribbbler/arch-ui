import React from 'react';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { DoorFrontIcon } from '@superuikit/icons/DoorFrontIcon';
import { TrainIcon } from '@superuikit/icons/TrainIcon';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Badge } from '../../../../../packages/components/src/Badge';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Grid } from '../../../../../packages/components/src/Grid';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../../packages/components/src/ProgressBar';
import { ProgressSteps } from '../../../../../packages/components/src/ProgressSteps';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { Stack } from '../../../../../packages/components/src/Stack';
import { formatDay } from '../travel/format';
import { RowEnd } from '../travel/RowEnd';
import { StayPicture } from '../travel/StayPicture';
import { getStop } from '../travel/stays';
import { pastTrips, trip } from './trip';

export interface TripHomeProps {
  isCheckedIn: boolean;
  unread: number;
  lastMessage: string;
}

/** The first screen: where you are on the way, and what comes next. */
export function TripHome({ isCheckedIn, unread, lastMessage }: TripHomeProps) {
  const { stay, start, end, train } = trip;
  const stop = getStop(stay.stop).name;
  return (
    <Stack gap="spacing-component-xl">
      <Card>
        <AspectRatioBox aspectRatio={16 / 10}>
          <StayPicture stay={stay} />
        </AspectRatioBox>
        <CardBody>
          <Stack gap="spacing-component-lg">
            <Stack gap="spacing-component-xs">
              <Heading level={2} size="small">
                {stay.name}
              </Heading>
              <Paragraph size="small" color="color-text-subtle">
                {stop}, {formatDay(start)} to {formatDay(end)}
              </Paragraph>
            </Stack>
            <Grid columns={2} gap="spacing-component-sm">
              <Button as="a" href="#/check-in" fullWidth>
                {isCheckedIn ? 'Door code' : 'Check in'}
              </Button>
              <Button as="a" href="#/details" kind="secondary" fullWidth>
                Trip details
              </Button>
            </Grid>
          </Stack>
        </CardBody>
      </Card>

      {!isCheckedIn && (
        <Stack as="section" aria-labelledby="way" gap="spacing-component-lg">
          <SectionHeading titleId="way" title={`${stop} in ${train.minutesLeft} min`} size="small" description="You are on the train. It is on time." />
          <ProgressBar value={((train.minutes - train.minutesLeft) / train.minutes) * 100} label="Train ride" />
          <ProgressSteps
            orientation="vertical"
            currentStep={1}
            steps={[
              { label: `${train.leaves} Aldercross Central`, description: `Coach ${train.coach}, platform 3` },
              { label: `${train.arrives} ${stop}`, description: 'Leave the station on the lake side', icon: <TrainIcon /> },
              { label: `${stay.walk} min walk`, description: `${stay.path}, past the bakery`, icon: <DirectionsWalkIcon /> },
              { label: `${trip.arrivesOnFoot} Front door`, description: 'Check-in is open from 15:00', icon: <DoorFrontIcon /> },
            ]}
          />
        </Stack>
      )}

      <Stack as="section" aria-labelledby="host" gap="spacing-component-md">
        <SectionHeading titleId="host" title="Your host" size="small" />
        <Card>
          <List>
            <ListItem
              href="#/messages"
              artwork={<Avatar name={stay.host} size="small" />}
              endEnhancer={
                <RowEnd>
                  {unread ? (
                    <Badge variant="info" emphasis="strong" label={`${unread} new message`}>
                      {unread}
                    </Badge>
                  ) : (
                    <ChevronRightIcon />
                  )}
                </RowEnd>
              }
            >
              <ListItemLabel description={lastMessage}>{stay.host}</ListItemLabel>
            </ListItem>
          </List>
        </Card>
      </Stack>

      <Stack as="section" aria-labelledby="past" gap="spacing-component-md">
        <SectionHeading titleId="past" title="Past trips" size="small" />
        <Card>
          <List>
            {pastTrips.map(({ stay: past, dates }) => (
              <ListItem
                key={past.id}
                endEnhancer={
                  <RowEnd>
                    <Label size="small" color="color-text-subtle">
                      {getStop(past.stop).name}
                    </Label>
                  </RowEnd>
                }
              >
                <ListItemLabel description={dates}>{past.name}</ListItemLabel>
              </ListItem>
            ))}
          </List>
        </Card>
      </Stack>
    </Stack>
  );
}
