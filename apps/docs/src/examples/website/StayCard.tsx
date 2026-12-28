import React from 'react';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Box } from '../../../../../packages/components/src/Box';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Rating } from '../../../../../packages/components/src/Rating';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Tag } from '../../../../../packages/components/src/Tag';
import { formatPrice } from '../travel/format';
import { StayPicture } from '../travel/StayPicture';
import { getStop, type Stay } from '../travel/stays';

export interface StayCardProps {
  stay: Stay;
  isSaved: boolean;
  onSave: (id: string) => void;
  level?: 2 | 3;
}

/** One stay in a list. The whole card opens it, and the heart keeps it for later. */
export function StayCard({ stay, isSaved, onSave, level = 3 }: StayCardProps) {
  return (
    <Box position="relative">
      <Card clickable href={`#/stays/${stay.id}`}>
        <AspectRatioBox aspectRatio={3 / 2}>
          <StayPicture stay={stay} />
        </AspectRatioBox>
        <CardBody>
          <Stack gap="spacing-component-small">
            <Inline justify="space-between" align="start" wrap={false} gap="spacing-component-small">
              <Heading level={level} size="xsmall">
                {stay.name}
              </Heading>
              <Rating isCompact value={stay.rating} size="small" />
            </Inline>
            <Paragraph size="small" color="color-text-subtle">
              {stay.kind} in {getStop(stay.stop).name}, sleeps {stay.sleeps}
            </Paragraph>
            <Inline justify="space-between" gap="spacing-component-small">
              <Tag
                icon={
                  <Icon size="small">
                    <DirectionsWalkIcon />
                  </Icon>
                }
              >{`${stay.walk} min walk`}</Tag>
              <Label>{formatPrice(stay.price)} a night</Label>
            </Inline>
          </Stack>
        </CardBody>
      </Card>
      <Box position="absolute" top="spacing-component-medium" end="spacing-component-medium">
        <Button
          kind="secondary"
          shape="circle"
          hasBackground
          isSelected={isSaved}
          aria-label={`Save ${stay.name}`}
          onClick={() => onSave(stay.id)}
        >
          <FavoriteIcon filled={isSaved} />
        </Button>
      </Box>
    </Box>
  );
}
