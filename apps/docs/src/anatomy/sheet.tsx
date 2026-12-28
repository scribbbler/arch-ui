import React from 'react';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Sheet } from '../../../../packages/components/src/Sheet';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: () => (
      <div className="superui-sheet superui-sheet--draggable docs-anatomy__in-place">
        <div className="superui-sheet__top">
          <div className="superui-sheet__handle docs-anatomy__hug" />
          <header className="superui-sheet__header">
            <Button
              className="superui-sheet__back"
              kind="tertiary"
              size="small"
              shape="square"
              aria-label="Back"
              startEnhancer={<ArrowBackIcon className="superui-sheet__back-icon" />}
            />
            <h2 className="superui-sheet__title">Pay</h2>
            <Button
              className="superui-sheet__close"
              kind="tertiary"
              size="small"
              shape="square"
              aria-label="Close"
              startEnhancer={<CloseIcon className="superui-sheet__close-icon" />}
            />
          </header>
        </div>
        <div className="superui-sheet__body">Pay by card or on delivery.</div>
        <footer className="superui-sheet__footer">
          <Button fullWidth>Continue</Button>
        </footer>
      </div>
    ),
    real: () => (
      <Sheet
        isOpen
        closeOnSwipe
        onClose={nothing}
        onBack={nothing}
        title="Payment"
        footer={<Button fullWidth>Continue</Button>}
      >
        Pay by card or on delivery.
      </Sheet>
    ),
    parts: [
      {
        name: 'Handle',
        need: 'optional',
        use: 'People drag it to change the height.',
        find: '.superui-sheet__handle',
        side: 'top',
      },
      {
        name: 'Back button',
        need: 'optional',
        use: 'Goes to the step before.',
        find: '.superui-sheet__back',
        side: 'start',
      },
      {
        name: 'Title',
        need: 'required',
        use: 'Says what the sheet is for.',
        find: '.superui-sheet__title',
        side: 'top',
      },
      {
        name: 'Close button',
        need: 'required',
        use: 'Closes the sheet.',
        find: '.superui-sheet__close',
        side: 'end',
      },
      {
        name: 'Body',
        need: 'required',
        use: 'Scrolls when there is a lot in it.',
        find: '.superui-sheet__body',
        side: 'end',
      },
      {
        name: 'Footer',
        need: 'optional',
        use: 'Keeps the main action in view.',
        find: '.superui-sheet__footer .superui-button',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
