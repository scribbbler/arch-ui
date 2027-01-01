import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Popover } from '../../../../packages/components/src/Popover';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'xsmall',
    scale: 'medium',
    show: () => (
      <div className="docs-anatomy__column">
        <Button className="docs-anatomy__edged" kind="secondary">
          Dates
        </Button>
        <div className="superui-popover superui-popover--visible superui-popover--arrow-bottom docs-anatomy__in-place">
          <div className="superui-popover__arrow" />
          <div className="superui-popover__padding">
            <Checkbox checked onChange={nothing}>
              Show dates
            </Checkbox>
          </div>
        </div>
      </div>
    ),
    real: () => (
      <Popover
        isOpen
        onClose={nothing}
        showArrow
        content={
          <div className="superui-popover__padding">
            <Checkbox checked onChange={nothing}>
              Show dates
            </Checkbox>
          </div>
        }
      >
        <Button kind="secondary">Dates</Button>
      </Popover>
    ),
    parts: [
      { name: 'Anchor', need: 'required', use: 'The button that opens it.', find: '.superui-button', side: 'top' },
      {
        name: 'Container',
        need: 'required',
        use: 'Sits beside the button, on top of the page.',
        find: '.superui-popover',
      },
      {
        name: 'Arrow',
        need: 'optional',
        use: 'Points at the button.',
        find: '.superui-popover__arrow',
        side: 'start',
        isJoined: true,
      },
      {
        name: 'Content',
        need: 'required',
        use: 'Anything small, such as a few choices.',
        find: '.superui-checkbox',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
