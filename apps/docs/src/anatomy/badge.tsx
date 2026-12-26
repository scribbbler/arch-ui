import React from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Badge } from '../../../../packages/components/src/Badge';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'With words',
    scale: 'large',
    show: () => <Badge variant="success">Active</Badge>,
    parts: [
      { name: 'Container', need: 'required', use: 'Its color fits the message.', find: '.superui-badge', side: 'top' },
      { name: 'Label', need: 'required', use: 'A short word or a count.', find: '.superui-badge', side: 'bottom' },
    ],
  },
  {
    caption: 'On another component',
    scale: 'medium',
    show: () => (
      <span className="docs-anatomy__spot">
        <Avatar name="Ada Reed" size="large" />
        <Badge placement="topRight" anchorShape="circle" variant="danger" emphasis="strong" label="3 new messages">
          3
        </Badge>
      </span>
    ),
    parts: [
      {
        name: 'Anchor',
        need: 'optional',
        use: 'The component that the badge sits on.',
        find: '.superui-avatar',
        side: 'bottom',
        isGroup: true,
      },
      { name: 'Count', need: 'optional', use: 'Says how many things are new.', find: '.superui-badge', side: 'end' },
    ],
  },
] satisfies AnatomyData;
