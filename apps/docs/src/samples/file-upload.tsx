/* The live examples on the page of File upload. */
import React, { useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import {
  FileUpload,
  useFileUploads,
  type FileUploadItem,
  type FileUploadProps,
} from '../../../../packages/components/src/FileUpload';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
import { nothing } from '../components/Anatomy/types';
import { NamedSamples } from '../components/Samples';

const choosePhotos = (
  <span>
    <strong>Choose photos</strong>, or drop them here
  </span>
);

/** Fills the progress in two seconds. Nothing is sent. */
const pretendToSend = (_: File, { onProgress, signal }: { onProgress: (progress: number) => void; signal: AbortSignal }) =>
  new Promise<void>((resolve) => {
    let progress = 0;
    const timer = setInterval(() => {
      progress += 10;
      onProgress(progress);
      if (progress === 100) {
        clearInterval(timer);
        resolve();
      }
    }, 200);
    signal.addEventListener('abort', () => clearInterval(timer));
  });

export function LivePhotos(): React.ReactElement {
  const uploads = useFileUploads({ send: pretendToSend });
  return (
    <FormControl>
      <FormLabel>Photos of your work</FormLabel>
      <FileUpload multiple accept="image/*" maxSize={10 * 1024 * 1024} maxFiles={5} {...uploads.field}>
        {choosePhotos}
        <small>Up to 5 images, 10 MB each</small>
      </FileUpload>
    </FormControl>
  );
}

/** Keeps the files that people add and remove. */
function useFiles(start: FileUploadItem[]): Pick<FileUploadProps, 'items' | 'onDrop' | 'onRemove'> {
  const [items, setItems] = useState(start);
  return {
    items,
    onDrop: (files) =>
      setItems([
        ...items,
        ...files.map((file, index) => ({
          id: `${file.name}-${items.length + index}-${file.lastModified}`,
          name: file.name,
          size: file.size,
          file,
        })),
      ]),
    onRemove: ({ id }) => setItems(items.filter((item) => item.id !== id)),
  };
}

/** Two pictures of the site, as photos that are online already. */
function useOnlinePhotos(): FileUploadItem[] {
  return [
    { id: 'lake', name: 'lake.jpg', size: 1400000, previewUrl: useBaseUrl('/img/components/landscape.svg') },
    { id: 'hike', name: 'hike.jpg', size: 3200000, previewUrl: useBaseUrl('/img/components/mountains.svg') },
  ];
}

export function PhotoGrid(): React.ReactElement {
  const files = useFiles(useOnlinePhotos());
  return (
    <FileUpload aria-label="Vacation photos" layout="grid" multiple accept="image/*" {...files}>
      {choosePhotos}
    </FileUpload>
  );
}

export function DocumentRows(): React.ReactElement {
  const files = useFiles([
    { id: 'may', name: 'invoice-may.pdf', size: 84000 },
    { id: 'june', name: 'invoice-june.pdf', size: 91000 },
    { id: 'july', name: 'invoice-july.pdf', size: 87000 },
  ]);
  return (
    <FileUpload aria-label="Invoices" layout="compact" multiple {...files}>
      <span>
        <strong>Choose invoices</strong>, or drop them here
      </span>
    </FileUpload>
  );
}

export function OnePhoto(): React.ReactElement {
  const files = useFiles([{ id: 'door', name: 'front-door.jpg', size: 1400000 }]);
  return (
    <FileUpload aria-label="Photo of the door" accept="image/*" hideZoneWhenFull {...files}>
      <span>
        <strong>Choose a photo</strong>, or drop it here
      </span>
    </FileUpload>
  );
}

export function FileStatus(): React.ReactElement {
  return (
    <FileUpload
      aria-label="Files for the landlord"
      multiple
      onRemove={nothing}
      onRetry={nothing}
      items={[
        { id: '1', name: 'front-door.jpg', size: 1400000 },
        { id: '2', name: 'kitchen.jpg', size: 3200000, status: 'uploading', progress: 62 },
        { id: '3', name: 'rental-contract.pdf', size: 210000, status: 'failed', error: 'You went offline.' },
      ]}
    >
      <span>
        <strong>Choose files</strong>, or drop them here
      </span>
    </FileUpload>
  );
}

export function UploadStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        { name: 'Enabled', sample: <FileUpload aria-label="Enabled">{choosePhotos}</FileUpload> },
        {
          name: 'Error',
          sample: (
            <FormControl invalid>
              <FormLabel>Photos</FormLabel>
              <FileUpload>{choosePhotos}</FileUpload>
              <FormErrorMessage>Add at least one photo</FormErrorMessage>
            </FormControl>
          ),
        },
        {
          name: 'Read-only',
          sample: (
            <FormControl readOnly>
              <FormLabel>Photos you sent</FormLabel>
              <FileUpload items={[{ id: '1', name: 'front-door.jpg', size: 1400000 }]} />
            </FormControl>
          ),
        },
        {
          name: 'Disabled',
          sample: (
            <FileUpload aria-label="Disabled" disabled>
              {choosePhotos}
            </FileUpload>
          ),
        },
      ]}
    />
  );
}

/** The two fields of a travel tip. */
function useTip(isNarrow = false) {
  const files = useFiles(useOnlinePhotos().slice(0, 1));
  const words = (
    <FormControl>
      <FormLabel>What should they see?</FormLabel>
      <Textarea rows={isNarrow ? 3 : 6} defaultValue="The lake is quiet in the morning. Take the first bus." />
    </FormControl>
  );
  const photos = (
    <FormControl>
      <FormLabel>Photos</FormLabel>
      <FileUpload multiple accept="image/*" maxFiles={3} {...files}>
        {choosePhotos}
        <small>Up to 3 images</small>
      </FileUpload>
    </FormControl>
  );
  return { words, photos };
}

export function NarrowTip(): React.ReactElement {
  const { words, photos } = useTip(true);
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-large">
        {words}
        {photos}
        <Button fullWidth>Share tip</Button>
      </Stack>
    </Box>
  );
}

export function WideTip(): React.ReactElement {
  const { words, photos } = useTip();
  return (
    <Box isContainer>
      <Stack gap="spacing-component-large">
        <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
          {words}
          {photos}
        </Grid>
        <Inline>
          <Button>Share tip</Button>
        </Inline>
      </Stack>
    </Box>
  );
}
