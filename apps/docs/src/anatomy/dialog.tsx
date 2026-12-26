import React from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Dialog } from '../../../../packages/components/src/Dialog';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <div className="superui-dialog docs-anatomy__in-place">
        <span className="superui-dialog__icon">
          <DeleteIcon />
        </span>
        <div className="superui-dialog__title">Delete this file?</div>
        <div className="superui-dialog__body">You can’t undo this.</div>
        <div className="superui-dialog__footer">
          <Button kind="tertiary" className="superui-dialog__cancel">
            Cancel
          </Button>
          <Button kind="secondary" className="superui-dialog__alternative">
            Archive
          </Button>
          <Button className="superui-dialog__confirm">Delete</Button>
        </div>
      </div>
    ),
    real: () => (
      <Dialog
        isOpen
        onClose={nothing}
        onConfirm={nothing}
        title="Delete this file?"
        icon={<DeleteIcon />}
        alternativeLabel="Archive"
        onAlternative={nothing}
      >
        You can’t undo this.
      </Dialog>
    ),
    parts: [
      {
        name: 'Icon',
        need: 'optional',
        use: 'Sets the tone at a glance.',
        find: '.superui-dialog__icon',
        side: 'start',
      },
      { name: 'Title', need: 'required', use: 'Asks the question.', find: '.superui-dialog__title', side: 'start' },
      { name: 'Body', need: 'optional', use: 'Says what will happen.', find: '.superui-dialog__body', side: 'start' },
      {
        name: 'Cancel button',
        need: 'recommended',
        use: 'Closes it, and nothing changes.',
        find: '.superui-dialog__cancel',
        side: 'bottom',
        narrowSide: 'end',
      },
      {
        name: 'Alternative button',
        need: 'optional',
        use: 'A third way out.',
        find: '.superui-dialog__alternative',
        side: 'bottom',
        narrowSide: 'end',
      },
      {
        name: 'Confirm button',
        need: 'required',
        use: 'Does what the title asks.',
        find: '.superui-dialog__confirm',
        side: 'bottom',
        narrowSide: 'end',
      },
    ],
  },
] satisfies AnatomyData;
