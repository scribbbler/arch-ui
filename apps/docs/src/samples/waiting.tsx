/* The live examples on the page of Loading states. */
import React, { useEffect, useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Skeleton, SkeletonGroup } from '../../../../packages/components/src/Skeleton';
import { Stack } from '../../../../packages/components/src/Stack';

const shapes = (
  <Stack gap="spacing-component-large">
    <Skeleton />
    <Skeleton />
    <Skeleton />
  </Stack>
);

/** The one on top: a list that loads again when people press the button. */
export function Projects(): React.ReactElement {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isLoading) return undefined;
    const timer = setTimeout(() => setIsLoading(false), 2500);
    return () => clearTimeout(timer);
  }, [isLoading]);

  return (
    <>
      <SkeletonGroup isLoading={isLoading} placeholder={shapes}>
        <List>
          <ListItem>Website</ListItem>
          <ListItem>Yearly report</ListItem>
          <ListItem>Move to a new office</ListItem>
        </List>
      </SkeletonGroup>
      <div>
        <Button kind="secondary" isLoading={isLoading} loadingText="Loading projects…" onClick={() => setIsLoading(true)}>
          Load the projects again
        </Button>
      </div>
    </>
  );
}

export const PhotoUpload = () => (
  <>
    <Label size="small">Uploading 8 photos</Label>
    <ProgressBar label="Uploading 8 photos" value={60} showLabel />
  </>
);
