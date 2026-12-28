/* The live examples on the page of Dialog. */
import React, { useEffect, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Dialog, type DialogProps } from '../../../../packages/components/src/Dialog';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { ExampleBadge } from '../components/ExampleBadge';
import { OpenSample } from '../components/Samples';

type SampleProps = Omit<DialogProps, 'isOpen' | 'onClose' | 'onConfirm' | 'onAlternative'> & { openLabel: string };

/** A button with a dialog that every answer closes. */
function Ask({ openLabel, isInTable, ...dialog }: SampleProps & { isInTable?: boolean }): React.ReactElement {
  return (
    <OpenSample label={openLabel} size={isInTable ? 'small' : undefined}>
      {(isOpen, close) => <Dialog {...dialog} isOpen={isOpen} onClose={close} onConfirm={close} onAlternative={close} />}
    </OpenSample>
  );
}

export const DeleteFile = ({ isInTable }: { isInTable?: boolean }) => (
  <Ask
    isInTable={isInTable}
    openLabel="Delete file"
    variant="danger"
    icon={<DeleteIcon />}
    title="Delete this file?"
    confirmLabel="Delete file"
    cancelLabel="Keep it"
  >
    Everyone in the project loses access to it.
  </Ask>
);

export const OneButton = () => (
  <Ask isInTable openLabel="Export file" size="small" showCancel={false} confirmLabel="Got it" title="Your export is ready">
    You can download it for seven days.
  </Ask>
);

export const TwoButtons = () => (
  <Ask isInTable openLabel="Archive project" confirmLabel="Archive" cancelLabel="Not now" title="Archive this project?">
    You can bring it back at any time.
  </Ask>
);

export const ThreeButtons = () => (
  <Ask
    isInTable
    openLabel="Close document"
    alternativeLabel="Don’t save"
    confirmLabel="Save"
    title="Save your changes?"
  >
    You changed the title and the due date.
  </Ask>
);

export const AskInCorner = () => (
  <Ask
    openLabel="Ask in the corner"
    placement="bottom-end"
    isBlocking={false}
    size="small"
    cancelLabel="Not now"
    confirmLabel="Rate it"
    title="How was the video call?"
  >
    It takes a few seconds.
  </Ask>
);

export const AskAtBottom = () => (
  <Ask
    openLabel="Ask at the bottom"
    placement="bottom"
    isBlocking={false}
    size="small"
    cancelLabel="Undo"
    confirmLabel="Keep it"
    title="Keep this layout?"
  >
    You moved three columns.
  </Ask>
);

export const WithBadge = () => (
  <Ask
    openLabel="Dialog with a badge"
    illustration={<ExampleBadge name="calendar" size={64} />}
    title="Add this to your calendar?"
    confirmLabel="Add"
    cancelLabel="Not now"
  >
    The team meeting is on Friday at 2 PM.
  </Ask>
);

export const WithIcon = () => (
  <Ask
    openLabel="Dialog with an icon"
    icon={<MailIcon />}
    title="Send the invite?"
    confirmLabel="Send"
    cancelLabel="Not yet"
  >
    Four people get an email.
  </Ask>
);

export function WithPicture(): React.ReactElement {
  const photo = useBaseUrl('/img/components/mountains.svg');
  return (
    <Ask
      openLabel="Dialog with a picture"
      picture={<img src={photo} alt="" />}
      title="Your album is ready"
      showCancel={false}
      confirmLabel="See the photos"
    >
      It has 48 photos from March.
    </Ask>
  );
}

/** How long the examples act busy. */
const BUSY_TIME = 1500;

/** The main button is busy for a moment, and then the dialog closes. */
export function BusyDialog({
  openLabel,
  onDone,
  ...dialog
}: SampleProps & { onDone?: () => void }): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  useEffect(() => {
    if (!isBusy) return undefined;
    const timer = setTimeout(() => {
      setIsBusy(false);
      setIsOpen(false);
      onDone?.();
    }, BUSY_TIME);
    return () => clearTimeout(timer);
  }, [isBusy, onDone]);
  return (
    <>
      <Button kind="secondary" onClick={() => setIsOpen(true)}>
        {openLabel}
      </Button>
      <Dialog
        {...dialog}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsBusy(true)}
        isConfirmLoading={isBusy}
      />
    </>
  );
}

const START = { name: 'Spring catalog', due: 'March 31' };

/** A form that only asks when something would get lost. */
export function ProjectSettings(): React.ReactElement {
  const [saved, setSaved] = useState(START);
  const [draft, setDraft] = useState(START);
  const [isAsking, setIsAsking] = useState(false);
  const [message, setMessage] = useState('');
  const isChanged = draft.name !== saved.name || draft.due !== saved.due;
  const leave = (text: string, next = saved) => {
    setSaved(next);
    setDraft(next);
    setIsAsking(false);
    setMessage(text);
  };
  return (
    <Stack gap="spacing-component-large">
      <div>
        <FormControl>
          <FormLabel>Project name</FormLabel>
          <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </FormControl>
        <FormControl>
          <FormLabel>Due date</FormLabel>
          <Input value={draft.due} onChange={(event) => setDraft({ ...draft, due: event.target.value })} />
        </FormControl>
      </div>
      <Inline gap="spacing-component-large">
        <Button kind="secondary" onClick={() => (isChanged ? setIsAsking(true) : leave('Closed. Nothing changed.'))}>
          Close settings
        </Button>
        <div role="status">
          <Paragraph size="small">{message}</Paragraph>
        </div>
      </Inline>
      <Dialog
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
        onConfirm={() => leave('Closed. Your changes are saved.', draft)}
        onAlternative={() => leave('Closed. The old values are back.')}
        cancelLabel="Keep editing"
        alternativeLabel="Don’t save"
        confirmLabel="Save"
        title="Save your changes?"
      >
        You changed the project name or the due date.
      </Dialog>
    </Stack>
  );
}

/** Someone leaves a team, and people see that it worked. */
export function TeamMember(): React.ReactElement {
  const [isGone, setIsGone] = useState(false);
  return (
    <Inline justify="space-between" gap="spacing-component-large">
      <Stack gap="spacing-component-xsmall">
        <Label>Omar Haddad</Label>
        <div role="status">
          <Paragraph size="small" color="color-text-subtle">
            {isGone ? 'No longer on the team' : 'Editor, on the team since March'}
          </Paragraph>
        </div>
      </Stack>
      {isGone ? (
        <Button kind="tertiary" onClick={() => setIsGone(false)}>
          Invite again
        </Button>
      ) : (
        <BusyDialog
          openLabel="Remove from team"
          variant="danger"
          title="Remove Omar Haddad?"
          confirmLabel="Remove"
          cancelLabel="Keep on team"
          onDone={() => setIsGone(true)}
        >
          He can’t open the files of this team anymore. You can invite him again.
        </BusyDialog>
      )}
    </Inline>
  );
}
