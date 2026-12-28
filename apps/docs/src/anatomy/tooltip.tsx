import React from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Tooltip } from '../../../../packages/components/src/Tooltip';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    show: () => (
      <div className="docs-anatomy__column">
        <div className="superui-tooltip superui-tooltip--visible superui-tooltip--top superui-tooltip--closable docs-anatomy__in-place">
          <span className="superui-tooltip__arrow" />
          <div className="superui-tooltip__text">Share this file</div>
          <Button
            className="superui-tooltip__close"
            kind="tertiary"
            size="xxsmall"
            shape="circle"
            aria-label="Close"
            startEnhancer={<CloseIcon />}
          />
        </div>
        <Button className="docs-anatomy__edged" kind="secondary" aria-label="Share" startEnhancer={<ShareIcon />} />
      </div>
    ),
    real: () => (
      <Tooltip content="Share this file" isOpen showArrow hasCloseButton>
        <Button kind="secondary" aria-label="Share" startEnhancer={<ShareIcon />} />
      </Tooltip>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Holds a few words of help.',
        find: '.superui-tooltip',
      },
      {
        name: 'Arrow',
        need: 'optional',
        use: 'Points at what the words are about.',
        find: '.superui-tooltip__arrow',
        side: 'end',
        isJoined: true,
      },
      {
        name: 'Anchor',
        need: 'required',
        use: 'The control that the words explain.',
        find: '.superui-button:not(.superui-tooltip__close)',
        side: 'start',
      },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Puts the tooltip away.',
        find: '.superui-tooltip__close',
        side: 'top',
      },
    ],
  },
] satisfies AnatomyData;
