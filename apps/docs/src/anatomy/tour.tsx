import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Heading } from '../../../../packages/components/src/Heading';
import { Tour } from '../../../../packages/components/src/Tour';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <div className="docs-anatomy__column">
        <span className="docs-anatomy__spot">
          <Button className="docs-anatomy__edged" kind="secondary" startEnhancer={<SearchIcon />}>
            Search
          </Button>
          <span className="superui-tour__highlight docs-anatomy__ring" />
        </span>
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
              size="small"
              shape="square"
              aria-label="Close"
              startEnhancer={<CloseIcon />}
            />
          </div>
          <div className="superui-tour__content">Search by name or by person.</div>
          <div className="superui-tour__footer">
            <span className="superui-tour__count">2 of 3</span>
            <Button kind="secondary" size="small">
              Back
            </Button>
            <Button size="small">Next</Button>
          </div>
        </div>
      </div>
    ),
    real: () => (
      <Tour
        isOpen
        defaultStep={1}
        steps={[
          { title: 'Welcome' },
          {
            title: 'Find a file',
            content: 'Search by name or by person.',
            target: 'body',
          },
          { title: 'Share it' },
        ]}
      />
    ),
    parts: [
      {
        name: 'Ring',
        need: 'optional',
        use: 'Shows which part of the page this is about.',
        find: '.superui-tour__highlight',
        side: 'end',
      },
      {
        name: 'Title',
        need: 'required',
        use: 'Names the step.',
        find: '.superui-tour__title',
        side: 'start',
      },
      {
        name: 'Close button',
        need: 'required',
        use: 'Ends the tour.',
        find: '.superui-tour__close',
        side: 'end',
      },
      {
        name: 'Body',
        need: 'optional',
        use: 'Explains one thing.',
        find: '.superui-tour__content',
        side: 'end',
      },
      {
        name: 'Step count',
        need: 'optional',
        use: 'Says how far people are, when there are several steps.',
        find: '.superui-tour__count',
        side: 'start',
      },
      {
        name: 'Back button',
        need: 'optional',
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
