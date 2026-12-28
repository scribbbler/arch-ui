import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { OpenWithIcon } from '@superuikit/icons/OpenWithIcon';
import { Button } from '../../../../packages/components/src/Button';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    show: () => (
      <div className="superui-checker docs-anatomy__in-place">
        <div className="superui-checker__panel docs-anatomy__in-place">
          <div className="superui-checker__header">
            <h2 className="superui-checker__heading">1 accessibility problem</h2>
            <span className="superui-checker__tools">
              <Button kind="tertiary" size="small" shape="circle" aria-label="Move" startEnhancer={<OpenWithIcon />} />
              <Button kind="tertiary" size="small" shape="circle" aria-label="Close" startEnhancer={<CloseIcon />} />
            </span>
          </div>
          <div className="superui-checker__body">
            <ul className="superui-checker__list">
              <li className="superui-checker__problem">
                <h3 className="superui-checker__title">
                  <button type="button" className="superui-checker__opener">
                    A button has no name
                  </button>
                </h3>
                <div className="superui-checker__part">
                  <h4 className="superui-checker__label">Who has trouble</h4>
                  <p className="superui-checker__text">People who use a screen reader.</p>
                  <h4 className="superui-checker__label">How to fix it</h4>
                  <p className="superui-checker__text">Add words to the button.</p>
                </div>
              </li>
            </ul>
          </div>
          <div className="superui-checker__footer">
            <Button kind="secondary" size="small">
              Check again
            </Button>
          </div>
        </div>
      </div>
    ),
    parts: [
      {
        name: 'Summary',
        need: 'required',
        use: 'Says how many problems there are.',
        find: '.superui-checker__heading',
        side: 'start',
      },
      {
        name: 'Move button',
        need: 'required',
        use: 'Takes the panel to another corner.',
        find: '.superui-checker__tools .superui-button',
        side: 'top',
      },
      {
        name: 'Close button',
        need: 'required',
        use: 'Closes the results.',
        find: '.superui-checker__tools .superui-button:last-child',
        side: 'end',
      },
      {
        name: 'Problem',
        need: 'required',
        use: 'People open it to read more.',
        find: '.superui-checker__opener',
        side: 'end',
      },
      {
        name: 'Explanation',
        need: 'required',
        use: 'Says who has trouble and how to fix it.',
        find: '.superui-checker__part',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Check again button',
        need: 'required',
        use: 'Checks the page once more.',
        find: '.superui-checker__footer .superui-button',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
