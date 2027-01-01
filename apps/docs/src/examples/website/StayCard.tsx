import React from 'react';
import { DirectionsWalkIcon } from '@superuikit/icons/DirectionsWalkIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody, CardHeader, CardMedia } from '../../../../../packages/components/src/Card';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { Rating } from '../../../../../packages/components/src/Rating';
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
    <Card clickable href={`#/stays/${stay.id}`}>
      <CardMedia
        action={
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
        }
      >
        <StayPicture stay={stay} />
      </CardMedia>
      <CardHeader
        level={level}
        heading={stay.name}
        paragraph={`${stay.kind} in ${getStop(stay.stop).name}, sleeps ${stay.sleeps}`}
      />
      <CardBody>
        <Inline justify="space-between" gap="spacing-component-small">
          <Rating isCompact value={stay.rating} size="small" />
          <Tag
            icon={
              <Icon size="small">
                <DirectionsWalkIcon />
              </Icon>
            }
          >{`${stay.walk} min walk`}</Tag>
          <Label>{formatPrice(stay.price)} a night</Label>
        </Inline>
      </CardBody>
    </Card>
  );
}
