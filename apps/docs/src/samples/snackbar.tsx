/* The live examples on the page of Snackbar. A press shows one bar, and puts the one before away. */
import React, { useEffect, useRef, useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button, type ButtonProps } from '../../../../packages/components/src/Button';
import { Divider } from '../../../../packages/components/src/Divider';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import {
  SnackbarProvider,
  useSnackbar,
  type SnackbarHandle,
  type SnackbarOptions,
} from '../../../../packages/components/src/Snackbar';
import { Stack } from '../../../../packages/components/src/Stack';

let last: SnackbarHandle | undefined;

/** Shows one bar at a time on this page, also from another example. */
function useOneBar(): (options: SnackbarOptions) => SnackbarHandle {
  const { snackbar } = useSnackbar();
  return (options) => {
    last?.close();
    last = snackbar(options);
    return last;
  };
}

interface OpenBarProps {
  label: string;
  options: SnackbarOptions;
  kind?: ButtonProps['kind'];
  size?: ButtonProps['size'];
}

function OpenButton({ label, options, kind = 'secondary', size }: OpenBarProps): React.ReactElement {
  const show = useOneBar();
  return (
    <Button kind={kind} size={size} onClick={() => show(options)}>
      {label}
    </Button>
  );
}

const OpenBar = (button: OpenBarProps) => (
  <SnackbarProvider>
    <OpenButton {...button} />
  </SnackbarProvider>
);

function DeleteButton(): React.ReactElement {
  const show = useOneBar();
  return (
    <Button
      onClick={() => {
        const bar = show({
          message: 'Photo deleted',
          actionLabel: 'Undo',
          onAction: () => bar.update({ message: 'Photo is back', actionLabel: undefined }),
        });
      }}
    >
      Delete photo
    </Button>
  );
}

export const DeletePhoto = () => (
  <SnackbarProvider>
    <DeleteButton />
  </SnackbarProvider>
);

export const Default = () => <OpenBar size="small" label="Move task" options={{ message: 'Task moved to Friday' }} />;
export const Success = () => (
  <OpenBar size="small" label="Upload photos" options={{ message: '8 photos uploaded', variant: 'success' }} />
);
export const Warning = () => (
  <OpenBar size="small" label="Add video" options={{ message: 'Your storage is almost full', variant: 'warning' }} />
);
export const Failed = () => (
  <OpenBar size="small" label="Upload photo" options={{ message: 'Couldn’t upload the photo', variant: 'error' }} />
);

function UploadButton(): React.ReactElement {
  const show = useOneBar();
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const upload = () => {
    clearInterval(timer.current);
    const bar = show({ message: 'Uploading 8 photos', isLoading: true, progress: 0 });
    let progress = 0;
    timer.current = setInterval(() => {
      progress += 20;
      if (progress < 100) {
        bar.update({ progress });
        return;
      }
      clearInterval(timer.current);
      bar.update({ message: '8 photos uploaded', isLoading: false, variant: 'success' });
    }, 500);
  };
  return (
    <Button kind="secondary" onClick={upload}>
      Upload photos
    </Button>
  );
}

export const Upload = () => (
  <SnackbarProvider>
    <UploadButton />
  </SnackbarProvider>
);

const TASKS = ['Call the printer', 'Book a room', 'Write to Ada Reed'];

function Tasks({ isNarrow }: { isNarrow: boolean }): React.ReactElement {
  const show = useOneBar();
  const [done, setDone] = useState<string[]>([]);
  const finish = (task: string) => {
    setDone((before) => [...before, task]);
    const bar = show({
      message: `“${task}” is done`,
      actionLabel: 'Undo',
      onAction: () => {
        setDone((before) => before.filter((one) => one !== task));
        bar.update({ message: `“${task}” is back`, actionLabel: undefined });
      },
    });
  };
  const open = TASKS.filter((task) => !done.includes(task));
  return (
    <Box
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack gap="spacing-component-medium">
        <Label>Today</Label>
        {open.map((task) => (
          <Stack key={task} gap="spacing-component-medium">
            <Inline justify="space-between" wrap={false} gap="spacing-component-medium">
              <span>{task}</span>
              <Button kind="secondary" size="small" aria-label={`Done: ${task}`} onClick={() => finish(task)}>
                Done
              </Button>
            </Inline>
            <Divider />
          </Stack>
        ))}
        {open.length === 0 && (
          <Inline justify="space-between" gap="spacing-component-medium">
            <span>That’s all for today.</span>
            <Button kind="secondary" size="small" onClick={() => setDone([])}>
              Start again
            </Button>
          </Inline>
        )}
      </Stack>
    </Box>
  );
}

/** A list of tasks. People finish one, and can take it back. */
export const TaskList = ({ isNarrow = false }: { isNarrow?: boolean }) => (
  <SnackbarProvider>
    <Tasks isNarrow={isNarrow} />
  </SnackbarProvider>
);
