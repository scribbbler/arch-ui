import React from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { Alert } from '../../../../packages/components/src/Alert';
import { Button } from '../../../../packages/components/src/Button';
/* Its styles, for the drawings below. A real one would open over the page. */
import '../../../../packages/components/src/Dialog';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { MapMarker } from '../../../../packages/components/src/MapMarker';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { PictureMap } from '../../../../packages/components/src/test-utils/PictureMap';
import { Toast } from '../../../../packages/components/src/Toast';
import type { Pair, PairGroups } from '../components/Pairs';

interface Drawing {
  title: string;
  /** What is in it. */
  children?: React.ReactNode;
  /** The way back, then the main button. */
  buttons: React.ReactNode;
  isDanger?: boolean;
}

function DialogDrawing({ title, children, buttons, isDanger = false }: Drawing): React.ReactElement {
  return (
    <div className={`superui-dialog ${isDanger ? 'superui-dialog--danger ' : ''}docs-guidance__in-place`}>
      {isDanger && (
        <span className="superui-dialog__icon">
          <DeleteIcon />
        </span>
      )}
      <div className="superui-dialog__title">{title}</div>
      {children && <div className="superui-dialog__body">{children}</div>}
      <div className="superui-dialog__footer">{buttons}</div>
    </div>
  );
}

const show = (drawing: Drawing) => () => <DialogDrawing {...drawing} />;
const twoButtons = (back: string, main: string) => (
  <>
    <Button kind="tertiary">{back}</Button>
    <Button>{main}</Button>
  </>
);

const keepOrDelete = (
  <>
    <Button kind="tertiary">Keep it</Button>
    <Button kind="dangerPrimary">Delete file</Button>
  </>
);

const leaveTeam = <DialogDrawing title="Leave this team?" buttons={twoButtons('Stay', 'Leave team')} />;
const publish = { title: 'Publish this page?', buttons: twoButtons('Not yet', 'Publish page') };
const deleteFile = { title: 'Delete this file?', children: 'You can’t get it back.' };

const showPlace = (isAtBottom: boolean) =>
  function Place() {
    return (
      <div className={`docs-guidance__over${isAtBottom ? ' docs-guidance__over--bottom' : ''}`}>
        <PictureMap>
          <MapMarker hasOutline label="Office" position={{ x: 164, y: isAtBottom ? 72 : 160 }} />
        </PictureMap>
        <DialogDrawing title="Is this right?" buttons={twoButtons('Move it', 'Yes, it is')} />
      </div>
    );
  };

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      isStill: true,
      do: { show: () => leaveTeam, reason: 'One question, and people can answer it right away.' },
      dont: {
        show: show({
          title: 'Invite someone',
          children: (
            <Stack gap="spacing-component-medium">
              {['Name', 'Email', 'Team'].map((name) => (
                <FormControl key={name}>
                  <FormLabel>{name}</FormLabel>
                  <Input />
                </FormControl>
              ))}
            </Stack>
          ),
          buttons: twoButtons('Cancel', 'Invite'),
        }),
        reason: 'Three fields are a form. Use a modal.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => <Toast variant="success" title="Changes saved" onClose={() => {}} />,
        reason: 'Good news goes away by itself, and people go on.',
      },
      dont: {
        show: show({ title: 'Changes saved', buttons: <Button>OK</Button> }),
        reason: 'Too many dialogs teach people to press the button without reading.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Inline>
              <Button kind="secondary">Leave team</Button>
            </Inline>
            {leaveTeam}
          </Stack>
        ),
        reason: 'People pressed the button, so they expect the question.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Paragraph>The meeting moves to Friday, because</Paragraph>
            <DialogDrawing title="Do you like our app?" buttons={twoButtons('No', 'Yes')} />
          </Stack>
        ),
        reason: 'It stops people in the middle of a sentence.',
      },
      hasBox: true,
    },
  ],
  Buttons: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({
          ...deleteFile,
          isDanger: true,
          buttons: keepOrDelete,
        }),
        reason: 'Only the button that deletes is red. The way back is quiet.',
      },
      dont: {
        show: show({
          ...deleteFile,
          isDanger: true,
          buttons: (
            <>
              <Button kind="dangerSecondary">Keep it</Button>
              <Button kind="dangerPrimary">Delete file</Button>
            </>
          ),
        }),
        reason: 'With two red buttons, both look dangerous.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: () => leaveTeam, reason: 'A button with words says how to go back.' },
      dont: {
        show: show({ title: 'Leave this team?', buttons: <Button>Leave team</Button> }),
        reason: 'Without a way back, people think that they have to leave.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({ title: 'The office is closed on Monday', buttons: <Button>Got it</Button> }),
        reason: 'There is nothing to choose, so one button is enough.',
      },
      dont: {
        show: show({ title: 'The office is closed on Monday', buttons: twoButtons('Cancel', 'OK') }),
        reason: 'Both buttons do the same, and people wonder what Cancel would stop.',
      },
    },
  ],
  Placement: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({ ...publish, children: <Alert variant="danger" title="You are offline. Try again later." /> }),
        reason: 'The problem shows in the dialog that is open.',
      },
      dont: {
        show: () => (
          <div className="docs-guidance__over">
            <DialogDrawing {...publish}>People with the link can read it. You can change it later.</DialogDrawing>
            <DialogDrawing title="You are offline" buttons={<Button>OK</Button>} />
          </div>
        ),
        reason: 'A second dialog hides the first, and people lose their way.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showPlace(true), reason: 'At the bottom, it leaves the place on the map in view.' },
      dont: { show: showPlace(false), reason: 'It covers the very thing it asks about.' },
      hasBox: true,
    },
  ],
};

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({ title: 'Delete this file?', buttons: keepOrDelete }),
        reason: 'The title names the thing, so people know which file goes away.',
      },
      dont: {
        show: show({ title: 'Are you sure?', buttons: keepOrDelete }),
        reason: 'People have to remember what they pressed.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Inline>
              <Button kind="secondary">Archive project</Button>
            </Inline>
            <DialogDrawing title="Archive this project?" buttons={twoButtons('Keep it', 'Archive')} />
          </Stack>
        ),
        reason: 'The dialog has the same words as the button that opened it.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Inline>
              <Button kind="secondary">Archive project</Button>
            </Inline>
            <DialogDrawing title="Change the status?" buttons={twoButtons('Keep it', 'Change')} />
          </Stack>
        ),
        reason: 'With other words, people think they pressed the wrong button.',
      },
      hasBox: true,
    },
  ],
  Message: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({
          title: 'Remove Omar?',
          children: 'He can’t open the projects any more. You can invite him again.',
          buttons: twoButtons('Keep him', 'Remove'),
        }),
        reason: 'It says what people lose, and if they can get it back.',
      },
      dont: {
        show: show({
          title: 'Remove Omar?',
          children: 'Omar will be removed.',
          buttons: twoButtons('Keep him', 'Remove'),
        }),
        reason: 'It only says the title again.',
      },
    },
  ],
};
