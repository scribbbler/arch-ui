import React from 'react';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Tooltip } from '../../../../packages/components/src/Tooltip';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    scale: 'medium',
    show: () => (
      <div className="docs-anatomy__column">
        <div className="superui-tooltip superui-tooltip--visible superui-tooltip--top docs-anatomy__in-place">
          Share this file
          <span className="superui-tooltip__arrow" />
        </div>
        <Button kind="secondary" aria-label="Share" startEnhancer={<ShareIcon />} />
      </div>
    ),
    real: () => (
      <Tooltip content="Share this file" isOpen showArrow>
        <Button kind="secondary" aria-label="Share" startEnhancer={<ShareIcon />} />
      </Tooltip>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Holds a few words of help.', find: '.superui-tooltip', side: 'end' },
      {
        name: 'Arrow',
        need: 'optional',
        use: 'Points at what the words are about.',
        find: '.superui-tooltip__arrow',
        side: 'start',
        isJoined: true,
      },
      {
        name: 'Anchor',
        need: 'required',
        use: 'The control that the words explain.',
        find: '.superui-button',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
