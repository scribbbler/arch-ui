import React from 'react';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { Badge } from '../../../../packages/components/src/Badge';
import { Button } from '../../../../packages/components/src/Button';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'With words',
    scale: 'large',
    show: () => <Badge variant="success">Active</Badge>,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Its color fits the message.',
        find: '.superui-badge',
      },
      {
        name: 'Label',
        need: 'optional',
        use: 'A short word or a count. A dot has none.',
        find: '.superui-badge',
        side: 'bottom',
        outline: 'words',
      },
    ],
  },
  {
    caption: 'On another component',
    scale: 'large',
    show: () => (
      <span className="docs-anatomy__spot">
        <Button className="docs-anatomy__edged" kind="secondary" aria-label="Messages" startEnhancer={<MailIcon />} />
        <Badge placement="topRight" variant="danger" emphasis="strong" label="3 new messages">
          3
        </Badge>
      </span>
    ),
    parts: [
      {
        name: 'Anchor',
        need: 'optional',
        use: 'The component that the badge sits on.',
        find: '.superui-button',
        side: 'bottom',
        isGroup: true,
      },
      {
        name: 'Count',
        need: 'optional',
        use: 'Says how many things are new.',
        find: '.superui-badge',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
