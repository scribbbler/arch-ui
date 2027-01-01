import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Box } from '../../../../packages/components/src/Box';
import { FileUpload, type FileUploadItem, type FileUploadProps } from '../../../../packages/components/src/FileUpload';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

const file = (name: string, more?: Partial<FileUploadItem>): FileUploadItem => ({ id: name, name, size: 640000, ...more });

const choose = (strong: string, rest: string, limits?: string) => (
  <>
    <span>
      <strong>{strong}</strong>
      {rest}
    </span>
    {limits && <small>{limits}</small>}
  </>
);

/** A field for files with a label above it. */
const show = (label: string, props: FileUploadProps) => () => (
  <FormControl>
    <FormLabel>{label}</FormLabel>
    <FileUpload onRemove={nothing} onRetry={nothing} {...props} />
  </FormControl>
);

const photos = choose('Choose photos', ', or drop them here');

const RECEIPTS = ['train.pdf', 'hotel.pdf', 'dinner.pdf'];
const CONTRACTS = ['rental-contract.pdf', 'phone-contract.pdf', 'work-contract.pdf'];

function PhotosAndPapers(): React.ReactElement {
  const lake = useBaseUrl('/img/components/landscape.svg');
  const hike = useBaseUrl('/img/components/mountains.svg');
  return (
    <Stack gap="spacing-component-xlarge">
      <FileUpload
        readOnly
        layout="grid"
        items={[file('lake.jpg', { previewUrl: lake }), file('hike.jpg', { previewUrl: hike })]}
      />
      <FileUpload readOnly layout="compact" items={CONTRACTS.map((name) => file(name))} />
    </Stack>
  );
}

/** What everybody around can read when a passport is shown large. */
const Passport = () => (
  <Stack gap="spacing-component-small">
    <Label>Passport</Label>
    <Box background="color-background-subtle" radius="radius-component-medium" padding="spacing-component-large">
      <Inline gap="spacing-component-large" wrap={false}>
        <Avatar name="Ada Reed" size="xlarge" />
        <Stack gap="spacing-component-xsmall">
          <Label size="large">Ada Reed</Label>
          <Paragraph size="small">Born May 4, 1988</Paragraph>
          <Paragraph size="small">No. X0000000</Paragraph>
        </Stack>
      </Inline>
    </Box>
    <Paragraph size="small">passport.jpg</Paragraph>
  </Stack>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    do: {
      show: show('Photos for your photo book', {
        children: choose('Choose photos', ', or drop them here', 'JPG or PNG, up to 10 MB'),
      }),
      reason: 'People know what fits before they choose.',
    },
    dont: {
      show: show('Photos for your photo book', {
        children: photos,
        items: [file('beach.heic', { size: 24000000, status: 'failed', error: 'We can only use JPG and PNG photos.' })],
      }),
      reason: 'They find out after a minute of waiting.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Receipts for your trip', {
        multiple: true,
        layout: 'compact',
        children: choose('Choose receipts', ', or drop them here'),
        items: RECEIPTS.map((name) => file(name)),
      }),
      reason: 'All receipts go to one place, in one go.',
    },
    dont: {
      show: () => (
        <Grid columns={2} gap="spacing-component-medium">
          {[1, 2, 3, 4].map((number) => (
            <React.Fragment key={number}>
              {show(`Receipt ${number}`, { children: choose('Choose a file', '') })()}
            </React.Fragment>
          ))}
        </Grid>
      ),
      reason: 'Four areas mean four times choosing, and a fifth receipt has no place.',
    },
  },
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          {show('Front of the card', { children: choose('Choose a photo', '') })()}
          {show('Back of the card', { children: choose('Choose a photo', '') })()}
        </Stack>
      ),
      reason: 'With a name on each area, both photos go to the right place.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          <FileUpload aria-label="Library card, first photo">{choose('Choose a photo', '')}</FileUpload>
          <FileUpload aria-label="Library card, second photo">{choose('Choose a photo', '')}</FileUpload>
        </Stack>
      ),
      reason: 'Which one is for the front?',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Vacation photos', {
        multiple: true,
        children: photos,
        items: [
          file('boat.jpg'),
          file('harbor.jpg', { status: 'failed', error: 'The connection was lost.' }),
          file('sunset.jpg', { status: 'uploading', progress: 45 }),
        ],
      }),
      reason: 'Each file says how it’s doing, and what went wrong.',
    },
    dont: {
      show: show('Vacation photos', { multiple: true, children: photos, progressMessage: 'Upload failed' }),
      reason: 'Something failed, but nobody knows which photo.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <PhotosAndPapers />,
      reason: 'Photos are easy to know by their picture, and papers by their name.',
    },
    dont: {
      show: () => <FileUpload readOnly layout="grid" items={CONTRACTS.map((name) => file(name))} />,
      reason: 'Three papers become three gray squares that look the same.',
    },
  },
  {
    isStill: true,
    do: {
      show: show('Passport', {
        hideZoneWhenFull: true,
        showPreviews: false,
        items: [file('passport.jpg')],
      }),
      reason: 'On a train, others see only the name of the file.',
    },
    dont: { show: () => <Passport />, reason: 'Everyone who sits nearby can read it.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      do: {
        show: show('Cover of your photo book', { children: choose('Choose a photo', ', or drop it here') }),
        reason: '“A photo” makes clear that there is only one cover.',
      },
      dont: {
        show: show('Cover of your photo book', { children: choose('Choose files', ', or drop them here') }),
        reason: 'People pick five, and four of them are refused.',
      },
    },
    {
      do: {
        show: show('Photos of the apartment', { multiple: true, children: photos }),
        reason: '“Choose” works with a thumb, a mouse and a keyboard.',
      },
      dont: {
        show: show('Photos of the apartment', { multiple: true, children: 'Drop photos here' }),
        reason: 'Nobody can drop a photo on a phone.',
      },
    },
  ],
};
