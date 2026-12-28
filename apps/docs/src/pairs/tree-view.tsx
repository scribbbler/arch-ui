import React from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { DownloadIcon } from '@superuikit/icons/DownloadIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Button } from '../../../../packages/components/src/Button';
import { TreeView, type TreeNode } from '../../../../packages/components/src/TreeView';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

/** An open branch with rows in it. The id is the way to it, so equal names have different ids. */
const open = (label: string, ...children: TreeNode[]): TreeNode => ({ id: `${label} open`, label, isExpanded: true, children });
/** A closed branch. */
const closed = (label: string): TreeNode => ({ id: `${label} closed`, label, children: [{ id: `in ${label}`, label: '' }] });
const file = (label: string): TreeNode => ({ id: label, label });

/** The name is for screen readers. Every tree on the page has another one. */
const show = (name: string, items: TreeNode[], selectedId?: string) =>
  function Tree() {
    return <TreeView aria-label={name} showGuides items={items} selectedId={selectedId} />;
  };

const LAKE = 'Lake';

const makeButtons = (icons: Record<string, React.ReactElement>, about: string) =>
  Object.entries(icons).map(([name, icon]) => (
    <Button key={name} kind="tertiary" size="xsmall" shape="circle" aria-label={`${name}: ${about}`} onClick={nothing}>
      {icon}
    </Button>
  ));

const REPORTS = ['Report for the board', 'Report for the team'];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: show('Folders', [open('Photos', open('2027', file('Lake'), file('Garden')), closed('2026'))]),
      reason: 'The photos are in folders, and the folders in another one.',
    },
    dont: {
      show: show('Files on one level', ['Lake', 'Garden', 'Office', 'Party'].map(file)),
      reason: 'Nothing is inside anything else. This is a list.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Three levels', [open('Photos', open('2027', file('Lake with the whole team')))]),
      reason: 'With three levels, even a longer name has room.',
    },
    dont: {
      show: show('Seven levels', [
        open('Files', open('Photos', open('2027', open('Summer', open('Team', open('Lake day', file('Lake with the whole team'))))))),
      ]),
      reason: 'At level seven there is hardly any room, and people don’t know where they are.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('The way is open', [open('Photos', open('2027', file(LAKE), file('Garden'))), closed('Invoices')], LAKE),
      reason: 'All folders above “Lake” are open, so people see where they are.',
    },
    dont: {
      show: show('Everything is closed', [closed('Photos'), closed('Invoices')], LAKE),
      reason: 'People are in “Lake”, but the tree doesn’t show it. They have to search again.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('One button', [
        open('Reports', ...REPORTS.map((label) => ({ ...file(label), endEnhancer: makeButtons({ More: <MoreHorizIcon size={16} /> }, label) }))),
      ]),
      reason: 'One button opens a menu with the rest, and the names stay easy to read.',
    },
    dont: {
      show: show('Four buttons', [
        open(
          'Reports',
          ...REPORTS.map((label) => ({
            ...file(label),
            endEnhancer: makeButtons({ Rename: <EditIcon size={16} />, Share: <ShareIcon size={16} />, Download: <DownloadIcon size={16} />, Delete: <DeleteIcon size={16} /> }, label),
          })),
        ),
      ]),
      reason: 'Four icons on every row push the names together.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Names: [
    {
      isFull: true,
      do: {
        show: show('Different names', [open('Office', file('Invoices 2026'), file('Invoices 2027'), file('Contracts'))]),
        reason: 'The year tells the two folders apart.',
      },
      dont: {
        show: show('The same name twice', [
          open('Office', { id: 'invoices-1', label: 'Invoices' }, { id: 'invoices-2', label: 'Invoices' }, file('Contracts')),
        ]),
        reason: 'People have to open both to find the right one.',
      },
    },
  ],
};
