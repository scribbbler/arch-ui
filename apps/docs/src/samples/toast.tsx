/* The live examples on the page of Toast. A press shows one toast, and puts the one before away. */
import React, { useEffect, useRef, useState } from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Box } from '../../../../packages/components/src/Box';
import { Button, type ButtonProps } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Stack } from '../../../../packages/components/src/Stack';
import { ToastProvider, useToast, type ToastHandle, type ToastOptions } from '../../../../packages/components/src/Toast';

let last: ToastHandle | undefined;

/** Shows one toast at a time on this page, also from another example. */
function useOneToast(): (options: ToastOptions) => ToastHandle {
  const { toast } = useToast();
  return (options) => {
    last?.close();
    last = toast(options);
    return last;
  };
}

/** A button that saves for a moment. The toast says so, and then that it's done. */
function SaveButton({ label, ...button }: Pick<ButtonProps, 'kind' | 'fullWidth'> & { label: string }): React.ReactElement {
  const show = useOneToast();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const save = () => {
    clearTimeout(timer.current);
    const saving = show({ title: 'Saving', isLoading: true });
    timer.current = setTimeout(() => saving.update({ title: 'Saved', variant: 'success', isLoading: false }), 1500);
  };
  return (
    <Button {...button} onClick={save}>
      {label}
    </Button>
  );
}

export const SaveChanges = () => (
  <ToastProvider>
    <SaveButton label="Save changes" />
  </ToastProvider>
);

function OpenButton({ label, options }: { label: string; options: ToastOptions }): React.ReactElement {
  const show = useOneToast();
  return (
    <Button kind="secondary" size="small" onClick={() => show(options)}>
      {label}
    </Button>
  );
}

const opens = (label: string, options: ToastOptions) => () => (
  <ToastProvider>
    <OpenButton label={label} options={options} />
  </ToastProvider>
);

export const Default = opens('Get an invite', { title: 'New event', description: 'Friday at ten' });
export const Success = opens('Save event', { title: 'Event saved', variant: 'success' });
export const Warning = opens('Open account', { title: 'Your plan ends on Friday', variant: 'warning' });
export const Danger = opens('Save offline', {
  title: 'Couldn’t save',
  description: 'Check your connection.',
  variant: 'danger',
  duration: 0,
});

/** A profile that people change and save. */
export function Profile({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [name, setName] = useState('Ada Reed');
  return (
    <ToastProvider>
      <Box
        isContainer
        border={isNarrow ? 'color-border-default' : undefined}
        radius="radius-component-large"
        padding={isNarrow ? 'spacing-component-large' : undefined}
      >
        <Stack gap="spacing-component-large">
          <Inline gap="spacing-component-medium" wrap={false}>
            <Avatar name={name || 'Ada Reed'} />
            <Label>Your profile</Label>
          </Inline>
          <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
            <FormControl>
              <FormLabel>Name</FormLabel>
              <Input value={name} onChange={(event) => setName(event.target.value)} />
            </FormControl>
            <FormControl>
              <FormLabel>City</FormLabel>
              <Input defaultValue="Lisbon" />
            </FormControl>
          </Grid>
          <Inline>
            <SaveButton label="Save profile" fullWidth={isNarrow} />
          </Inline>
        </Stack>
      </Box>
    </ToastProvider>
  );
}
