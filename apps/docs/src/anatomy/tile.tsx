import React from 'react';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { Tile } from '../../../../packages/components/src/Tile';
import { TileGroup } from '../../../../packages/components/src/TileGroup';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <TileGroup legend="Plan" value="team" onChange={nothing}>
        <Tile value="team" label="Team" description="Up to 10 people" media={<GroupIcon />} endContent="$20" />
      </TileGroup>
    ),
    parts: [
      {
        name: 'Group label',
        need: 'required',
        use: 'Says what the tiles are about. It comes from the group.',
        find: 'legend',
        side: 'start',
      },
      {
        name: 'Container',
        need: 'required',
        use: 'The whole tile can be pressed.',
        find: '.superui-tile',
        side: 'top',
      },
      { name: 'Media', need: 'optional', use: 'A picture or an icon.', find: '.superui-tile__media', side: 'start' },
      {
        name: 'Label',
        need: 'recommended',
        use: 'Says what the choice is.',
        find: '.superui-tile__label',
        side: 'top',
      },
      {
        name: 'Description',
        need: 'optional',
        use: 'A few more words.',
        find: '.superui-tile__description',
        side: 'bottom',
      },
      {
        name: 'End content',
        need: 'optional',
        use: 'A short detail, such as a price.',
        find: '.superui-tile__end',
        side: 'bottom',
      },
      {
        name: 'Selection mark',
        need: 'required',
        use: 'Shows if the tile is chosen.',
        find: '.superui-tile__mark',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
