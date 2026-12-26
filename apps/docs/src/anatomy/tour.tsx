import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Heading } from '../../../../packages/components/src/Heading';
import { Tour } from '../../../../packages/components/src/Tour';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <div className="superui-tour superui-tour--visible docs-anatomy__in-place">
        <div className="superui-tour__header">
          <div className="superui-tour__title">
            <Heading level={2} size="xsmall">
              Find a file
            </Heading>
          </div>
          <Button
            className="superui-tour__close"
            kind="tertiary"
            size="compact"
            shape="square"
            aria-label="Close"
            startEnhancer={<CloseIcon />}
          />
        </div>
        <div className="superui-tour__content">Search by name or by person.</div>
        <div className="superui-tour__footer">
          <span className="superui-tour__count">2 of 3</span>
          <Button kind="secondary" size="compact">
            Back
          </Button>
          <Button size="compact">Next</Button>
        </div>
      </div>
    ),
    real: () => (
      <Tour
        isOpen
        defaultStep={1}
        steps={[
          { title: 'Welcome' },
          { title: 'Find a file', content: 'Search by name or by person.' },
          { title: 'Share it' },
        ]}
      />
    ),
    parts: [
      { name: 'Title', need: 'required', use: 'Names the step.', find: '.superui-tour__title', side: 'start' },
      { name: 'Close button', need: 'required', use: 'Ends the tour.', find: '.superui-tour__close', side: 'end' },
      { name: 'Body', need: 'optional', use: 'Explains one thing.', find: '.superui-tour__content', side: 'end' },
      {
        name: 'Step count',
        need: 'required',
        use: 'Says how far people are.',
        find: '.superui-tour__count',
        side: 'start',
      },
      {
        name: 'Back button',
        need: 'required',
        use: 'Goes one step back. It shows from the second step.',
        find: '.superui-tour__footer .superui-button',
        side: 'bottom',
      },
      {
        name: 'Next button',
        need: 'required',
        use: 'Goes one step on.',
        find: '.superui-tour__footer .superui-button:last-of-type',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
