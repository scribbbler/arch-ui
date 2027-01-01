import React from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { Button, type ButtonProps } from '../../../../packages/components/src/Button';
/* Its styles, for the drawings below. A real one would open over the page. */
import '../../../../packages/components/src/Dialog';
import { Inline } from '../../../../packages/components/src/Inline';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Snackbar } from '../../../../packages/components/src/Snackbar';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import { DialogDrawing, field, ModalDrawing, twoButtons, Window } from '../samples/modal';

const showButtons = (...buttons: ButtonProps[]) => () => (
  <Inline gap="spacing-component-small">
    {buttons.map((button, index) => (
      <Button key={index} size="small" {...button} />
    ))}
  </Inline>
);

/** A list of bookmarks, with something in front of it. */
const showBookmarks = (inFront: React.ReactNode, isAtBottom = false) =>
  function Bookmarks() {
    return (
      <div className={`docs-guidance__over${isAtBottom ? ' docs-guidance__over--bottom' : ''}`}>
        <Window
          isLow
          page={
            <List>
              {['Bread without a machine', 'Trains to the coast', 'How to fix a tap'].map((name) => (
                <ListItem key={name}>{name}</ListItem>
              ))}
            </List>
          }
        />
        {inFront}
      </div>
    );
  };

const deleteAccount = (
  <DialogDrawing title="Delete your account?" buttons={twoButtons('Keep account', 'Delete account', true)}>
    Your 60 playlists go away for good.
  </DialogDrawing>
);

/** Questions that come after each other. */
const showQuestions = (...questions: { when: string; title: string; text?: string }[]) =>
  function Questions() {
    return (
      <Stack gap="spacing-component-large">
        {questions.map(({ when, title, text }) => (
          <Stack key={when} gap="spacing-component-small">
            <Paragraph size="small" color="color-text-subtle">
              {when}
            </Paragraph>
            <DialogDrawing title={title} buttons={twoButtons('Keep recording', 'Delete recording', true)}>
              {text}
            </DialogDrawing>
          </Stack>
        ))}
      </Stack>
    );
  };

const recording = { when: 'After “Delete”', title: 'Delete this recording?', text: 'It is 42 minutes long, and there is no copy.' };

const showContacts = (title: string) => () => (
  <DialogDrawing title={title} buttons={twoButtons('Keep contacts', 'Delete contacts', true)}>
    You can’t get them back.
  </DialogDrawing>
);

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: showBookmarks(<Snackbar message="Bookmark removed" actionLabel="Undo" onAction={nothing} autoHideDuration={0} onClose={nothing} />, true),
      reason: 'It’s gone at once, and one press brings it back.',
    },
    dont: {
      show: showBookmarks(<DialogDrawing title="Remove this bookmark?" buttons={twoButtons('Keep it', 'Remove')} />),
      reason: 'If every small thing asks, people press the button without reading.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: () => deleteAccount, reason: 'There is no way back, so one question is worth it.' },
    dont: {
      show: () => (
        <DialogDrawing title="Close the settings?" buttons={twoButtons('Stay here', 'Close settings')}>
          You can open them again at any time.
        </DialogDrawing>
      ),
      reason: 'Nothing gets lost, so there is nothing to ask.',
    },
  },
  {
    do: {
      show: showButtons({ kind: 'secondary', children: 'Pause plan' }, { kind: 'dangerSecondary', children: 'Delete all songs' }),
      reason: 'Red is only on the button that takes something away.',
    },
    dont: {
      show: showButtons({ kind: 'dangerSecondary', children: 'Pause plan' }, { kind: 'dangerSecondary', children: 'Delete all songs' }),
      reason: 'A pause loses nothing. Now red doesn’t warn anyone.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <ModalDrawing title="Rename playlist" buttons={twoButtons('Cancel', 'Save name')}>
          {field('Name', 'Songs for the road')}
        </ModalDrawing>
      ),
      reason: 'One task with an end. Then people are back where they were.',
    },
    dont: {
      show: () => (
        <ModalDrawing title="Playlist">
          <List>
            {['Songs', 'People', 'Settings'].map((name) => (
              <ListItem key={name} endEnhancer={<ArrowForwardIcon />}>
                <ListItemLabel>{name}</ListItemLabel>
              </ListItem>
            ))}
          </List>
        </ModalDrawing>
      ),
      reason: 'It leads to three other places. How do people get back?',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: showQuestions(recording), reason: 'One clear question has all that people need to choose.' },
    dont: {
      show: showQuestions(recording, { when: 'After “Delete recording”', title: 'Are you really sure?' }),
      reason: 'The second one says nothing new, and people start to doubt.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Confirmation dialogs': [
    {
      isFull: true,
      isStill: true,
      do: { show: showContacts('Delete 12 contacts?'), reason: 'The title says what goes away, and how much of it.' },
      dont: { show: showContacts('Do you want to continue?'), reason: 'Continue with what? The title could be about anything.' },
    },
    {
      do: {
        show: showButtons({ kind: 'secondary', children: 'Keep file' }, { kind: 'dangerPrimary', children: 'Delete file' }),
        reason: 'You can choose from the buttons alone.',
      },
      dont: {
        show: showButtons({ kind: 'secondary', children: 'No' }, { kind: 'dangerPrimary', children: 'Yes' }),
        reason: 'Yes to what? You have to read the question again.',
      },
      hasBox: true,
    },
  ],
};
