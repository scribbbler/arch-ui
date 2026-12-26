import React from 'react';
import { StarIcon } from '@superuikit/icons/StarIcon';
import { Alert } from '../../../../packages/components/src/Alert';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../packages/components/src/Card';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Inline } from '../../../../packages/components/src/Inline';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Rating } from '../../../../packages/components/src/Rating';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { Toggle } from '../../../../packages/components/src/Toggle';
import './SharingPicture.css';

const nothing = () => {};

/**
 * The picture people see when someone shares a link to this site: static/img/sharing.png.
 *
 * No page shows this. To make the picture again, put it on a page of its own for a moment. Then
 * take a screenshot in a window of 1200 by 630.
 */
export default function SharingPicture(): React.ReactElement {
  return (
    <div className="docs-sharing">
      <div>
        <p className="docs-sharing__title">Super UI</p>
        <p className="docs-sharing__text">Buttons, forms, menus and the other parts an app needs</p>
        <Inline gap="spacing-component-md">
          <Button size="large">Book a class</Button>
          <Button size="large" kind="secondary">
            Ask a question
          </Button>
        </Inline>
      </div>
      <Stack gap="spacing-component-xl">
        <Alert variant="success" title="You are in" description="See you on Friday at six." />
        <Card>
          <CardBody>
            <Stack gap="spacing-component-xl">
              <SegmentedControl
                aria-label="Class"
                activeId="wheel"
                onChange={nothing}
                options={[
                  { id: 'wheel', label: 'Wheel' },
                  { id: 'hand', label: 'By hand' },
                  { id: 'glaze', label: 'Glazing' },
                ]}
              />
              <Inline gap="spacing-component-lg" align="center">
                <Tag icon={<StarIcon />}>Beginner</Tag>
                <Rating value={4} onChange={nothing} aria-label="Rating" />
              </Inline>
              <Checkbox checked onChange={nothing}>
                Bring an apron for me
              </Checkbox>
              <Toggle checked onChange={nothing}>
                Remind me
              </Toggle>
              <ProgressBar label="Places taken" value={65} />
            </Stack>
          </CardBody>
        </Card>
      </Stack>
    </div>
  );
}
