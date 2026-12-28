import React, { useEffect, useRef, useState } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { DoorFrontIcon } from '@superuikit/icons/DoorFrontIcon';
import { FireplaceIcon } from '@superuikit/icons/FireplaceIcon';
import { Accordion } from '../../../../../packages/components/src/Accordion';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Display } from '../../../../../packages/components/src/Display';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { ProgressSteps } from '../../../../../packages/components/src/ProgressSteps';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { SlideButton } from '../../../../../packages/components/src/SlideButton';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Tag } from '../../../../../packages/components/src/Tag';
import { StayPicture } from '../travel/StayPicture';
import { CHECK_IN_TIME, trip } from './trip';

export interface CheckInProps {
  isCheckedIn: boolean;
  onCheckIn: () => void;
}

const { stay, door, wifi } = trip;

const help = [
  {
    title: 'The code doesn’t work',
    content: 'Press the star first, then the four digits, and wait for the green light. If it stays red, write to Ines. She lives five minutes away.',
  },
  { title: 'Lighting the stove', content: 'Open the lower vent, light the paper, and close the door. Close the vent halfway after ten minutes.' },
  { title: 'Hot water', content: 'It takes a minute to get warm. There is enough for three showers in a row.' },
];

export function CheckIn({ isCheckedIn, onCheckIn }: CheckInProps) {
  const [isShown, setIsShown] = useState(false);
  const wasCheckedIn = useRef(isCheckedIn);
  const statusRef = useRef<HTMLSpanElement>(null);

  /* The button is gone after checking in, so the focus and the page move to the news. */
  useEffect(() => {
    if (isCheckedIn && !wasCheckedIn.current) statusRef.current?.focus();
    wasCheckedIn.current = isCheckedIn;
  }, [isCheckedIn]);

  return (
    <Stack gap="spacing-component-xlarge">
      <Card>
        <AspectRatioBox aspectRatio={2}>
          <StayPicture stay={stay} />
        </AspectRatioBox>
        <CardBody>
          <Stack gap="spacing-component-medium" align="start">
            {isCheckedIn && (
              <Tag
                ref={statusRef}
                tabIndex={-1}
                variant="success"
                icon={
                  <Icon size="small">
                    <CheckCircleIcon filled />
                  </Icon>
                }
              >
                Checked in
              </Tag>
            )}
            <Paragraph color="color-text-subtle">Door code</Paragraph>
            <Display isMono size="small">
              {isShown || isCheckedIn ? door : '••••'}
            </Display>
            {!isCheckedIn && (
              <Button kind="secondary" isSelected={isShown} onClick={() => setIsShown(!isShown)}>
                {isShown ? 'Hide code' : 'Show code'}
              </Button>
            )}
            <Paragraph size="small">
              {isCheckedIn
                ? `The code works until you leave. Wifi: ${wifi.name}, password ${wifi.password}.`
                : `It works from ${CHECK_IN_TIME} today, until you leave.`}
            </Paragraph>
          </Stack>
        </CardBody>
      </Card>

      <Stack as="section" aria-labelledby="steps" gap="spacing-component-large">
        <SectionHeading titleId="steps" title="Check-in steps" size="small" />
        <ProgressSteps
          orientation="vertical"
          currentStep={isCheckedIn ? 3 : 0}
          steps={[
            { label: 'Walk to the boathouse', description: stay.steps.join(' '), icon: <DirectionsWalkIcon /> },
            { label: 'Open the door', description: 'The lock is on the right, under a wooden lid. Press the star, then the code.', icon: <DoorFrontIcon /> },
            { label: 'Light the stove', description: 'It is laid already. The matches are on the shelf.', icon: <FireplaceIcon /> },
          ]}
        />
      </Stack>

      {!isCheckedIn && (
        <Stack gap="spacing-component-small">
          <SlideButton onConfirm={onCheckIn}>Slide to check in</SlideButton>
          <Paragraph size="small" color="color-text-subtle">
            Slide when you’re inside. Ines then knows that everything went well.
          </Paragraph>
        </Stack>
      )}

      <Stack as="section" aria-labelledby="help" gap="spacing-component-small">
        <SectionHeading titleId="help" title="Help" size="small" />
        <Accordion items={help} />
      </Stack>
    </Stack>
  );
}
