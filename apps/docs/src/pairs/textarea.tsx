import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { LockIcon } from '@superuikit/icons/LockIcon';
import { FormCounter } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Textarea, type TextareaProps } from '../../../../packages/components/src/Textarea';
import { Field, type FieldProps } from '../samples/form-field';
import type { Pair, PairGroups } from '../components/Pairs';

/** One field with a textarea. */
const show = (field: FieldProps, textarea: TextareaProps = {}) =>
  function OneField() {
    return (
      <Field {...field}>
        <Textarea {...textarea} />
      </Field>
    );
  };

const message = 'Hello Mia, thank you for the lamp. It arrived today, and it looks great next to the sofa.';
const wish = 'Happy birthday, Omar!';

export default [
  {
    isFull: true,
    do: {
      show: show({ label: 'What happened?' }),
      reason: 'Three lines say: tell us a little.',
    },
    dont: {
      show: show({ label: 'First name' }),
      reason: 'Three lines for one word. People wonder what else to write.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ label: 'Note for the driver', hint: 'Such as a door code, or where to park.' }),
      reason: 'The name is above and the help below, so both stay while people write.',
    },
    dont: {
      show: () => <Textarea aria-label="Note for the driver" placeholder="Tell the driver more" />,
      reason: 'The only words are inside the field, and gone after one letter.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ label: 'Gift note', end: <FormCounter count={wish.length} max={200} /> }, { defaultValue: wish }),
      reason: 'The counter is there from the start, so nobody is surprised at the end.',
    },
    dont: {
      show: show({ label: 'Gift note' }, { defaultValue: 'Happy birthday, Omar! We hope you have a gre' }),
      reason: 'The text stops in the middle of a word, and nobody knows why.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ label: 'Your message' }, { autoResize: true, defaultValue: message }),
      reason: 'It grows with the text, so people can read all of it.',
    },
    dont: {
      show: show({ label: 'Your message' }, { rows: 1, resize: 'none', defaultValue: message }),
      reason: 'It’s one line high, and people see a few words of their letter.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: show({ label: 'Your message' }, { clearable: true, defaultValue: 'See you on Friday.' }),
      reason: 'One sign at the end is easy to understand.',
    },
    dont: {
      show: () => (
        <Field label="Your message">
          <div className="superui-textarea-wrapper superui-textarea-wrapper--medium superui-textarea-wrapper--has-icon">
            <textarea
              aria-label="Your message"
              rows={3}
              className="superui-textarea superui-textarea--medium superui-textarea--resize-vertical"
              defaultValue="See you on Friday."
            />
            <span className="superui-textarea__trailing-icon">
              <Inline gap="spacing-component-small">
                <CloseIcon />
                <CheckIcon />
                <LockIcon />
              </Inline>
            </span>
          </div>
        </Field>
      ),
      reason: 'A cross, a check mark and a lock. Is it wrong, right or closed?',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: {
        show: show({ label: 'What did you like best?' }),
        reason: 'A question is easy to start with.',
      },
      dont: {
        show: show({ label: 'Comments' }),
        reason: 'About what? Many people leave it empty.',
      },
    },
  ],
};
