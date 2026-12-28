/* The live examples on the page of Tree view. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { TreeView, type TreeNode } from '../../../../packages/components/src/TreeView';

interface Branch {
  id: string;
  label: string;
  /** Something at the end of the row. */
  end?: React.ReactNode;
  children?: Branch[];
}

interface Props {
  name: string;
  branches: Branch[];
  defaultOpen: string[];
  defaultSelected: string;
  /** Lines on the side, for a deep tree. */
  showGuides?: boolean;
}

/** A tree that keeps by itself what is open and selected. */
function Tree({ name, branches, defaultOpen, defaultSelected, showGuides }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const [selected, setSelected] = useState(defaultSelected);
  const makeNode = ({ id, label, end, children }: Branch): TreeNode => ({
    id,
    label,
    endEnhancer: end,
    isExpanded: open.includes(id),
    children: children?.map(makeNode),
  });
  return (
    <TreeView
      aria-label={name}
      showGuides={showGuides}
      selectedId={selected}
      onSelect={setSelected}
      onToggle={(id) => setOpen(open.includes(id) ? open.filter((other) => other !== id) : [...open, id])}
      items={branches.map(makeNode)}
    />
  );
}

const makeRename = (label: string) => (
  <Button size="xsmall" kind="tertiary" aria-label={`Rename ${label}`}>
    Rename
  </Button>
);

const FILES: Branch[] = [
  {
    id: 'photos',
    label: 'Photos',
    children: [
      { id: 'summer', label: 'Summer', end: makeRename('Summer') },
      { id: 'team', label: 'Team', end: makeRename('Team') },
    ],
  },
  {
    id: 'invoices',
    label: 'Invoices',
    children: [
      { id: 'this-year', label: 'This year', children: [{ id: 'march', label: 'March' }, { id: 'april', label: 'April' }] },
      { id: 'last-year', label: 'Last year' },
    ],
  },
];

export const Files = () => <Tree name="Files" branches={FILES} defaultOpen={['photos']} defaultSelected="summer" />;

export const ThreeLevels = () => (
  <Tree showGuides name="Files on a phone" branches={FILES} defaultOpen={['invoices', 'this-year']} defaultSelected="march" />
);

const COMPANY: Branch[] = [
  {
    id: 'design',
    label: 'Design',
    end: 5,
    children: [
      { id: 'drawing', label: 'Drawing', end: 2 },
      { id: 'writing', label: 'Writing', end: 3 },
    ],
  },
  {
    id: 'sales',
    label: 'Sales',
    end: 8,
    children: [
      { id: 'north', label: 'North', end: 3 },
      { id: 'south', label: 'South', end: 5 },
    ],
  },
];

export const Company = () => <Tree name="Teams" branches={COMPANY} defaultOpen={['sales']} defaultSelected="south" />;
