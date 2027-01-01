/* The live examples on the page of Skeleton. */
import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { AspectRatioBox } from '../../../../packages/components/src/AspectRatioBox';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Skeleton, SkeletonGroup } from '../../../../packages/components/src/Skeleton';
import { Stack } from '../../../../packages/components/src/Stack';
import './skeleton.css';

const ALBUMS = [
  { name: 'A weekend at the lake', words: '12 photos, shared by Mei Tanaka' },
  { name: 'Hiking in May', words: '34 photos, shared by Omar Haddad' },
  { name: 'Garden party', words: '8 photos, shared by Ada Reed' },
];

/** The same box for the photo, and room for the same two lines. */
export function AlbumShape({ photo, words }: { photo?: React.ReactNode; words?: React.ReactNode }): React.ReactElement {
  return (
    <Stack gap="spacing-component-medium">
      <AspectRatioBox aspectRatio={16 / 9}>{photo ?? <Skeleton variant="rectangular" fillSpace />}</AspectRatioBox>
      {words ?? <Skeleton rows={2} />}
    </Stack>
  );
}

function Album({ name, words }: (typeof ALBUMS)[number]): React.ReactElement {
  return (
    <AlbumShape
      photo={<img className="docs-skeleton-photo" src={useBaseUrl('/img/components/landscape.svg')} alt="" />}
      words={
        <Stack gap="spacing-component-xsmall">
          <Label>{name}</Label>
          <Paragraph size="small" color="color-text-subtle">
            {words}
          </Paragraph>
        </Stack>
      }
    />
  );
}

/** Albums that load, and a button that lets people see both moments. */
export function Albums({ count = 3, isLoadingFirst = true }: { count?: number; isLoadingFirst?: boolean }): React.ReactElement {
  const [isLoading, setIsLoading] = useState(isLoadingFirst);
  const albums = ALBUMS.slice(0, count);
  const grid = (show: (album: (typeof ALBUMS)[number]) => React.ReactNode) => (
    <Grid columns={{ base: 1, medium: count }} gap="spacing-component-large">
      {albums.map((album) => (
        <React.Fragment key={album.name}>{show(album)}</React.Fragment>
      ))}
    </Grid>
  );
  return (
    <Box isContainer>
      <Stack gap="spacing-component-large">
        <SkeletonGroup isLoading={isLoading} placeholder={grid(() => <AlbumShape />)}>
          {grid((album) => (
            <Album {...album} />
          ))}
        </SkeletonGroup>
        <Inline>
          <Button size="small" kind="secondary" onClick={() => setIsLoading(!isLoading)}>
            {isLoading ? 'Finish loading' : 'Load again'}
          </Button>
        </Inline>
      </Stack>
    </Box>
  );
}

export const TextShape = () => <Skeleton rows={2} />;
export const CircleShape = () => <Skeleton variant="circular" width="48px" height="48px" />;
export const BoxShape = () => <Skeleton variant="rectangular" height="48px" />;
