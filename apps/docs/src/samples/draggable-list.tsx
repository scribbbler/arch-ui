/* The live examples on the page of Draggable list. */
import React, { useState } from 'react';
import { DndList, type DndItem, type DndListProps } from '../../../../packages/components/src/DndList';

const TASKS: DndItem[] = [
  { id: 'design', label: 'Design' },
  { id: 'write', label: 'Write' },
  { id: 'review', label: 'Review' },
  { id: 'publish', label: 'Publish' },
];

/** The name is for screen readers. Every list on the page has another one. */
export function Steps({ name = 'Tasks', ...props }: DndListProps & { name?: string }): React.ReactElement {
  const [items, setItems] = useState(TASKS);
  return <DndList aria-label={name} {...props} items={items} onChange={setItems} />;
}

export function Playlist(): React.ReactElement {
  const [items, setItems] = useState<DndItem[]>([
    { id: 'rain', label: 'Rain on the roof' },
    { id: 'morning', label: 'Morning coffee' },
    { id: 'train', label: 'Last train home' },
  ]);
  return <DndList aria-label="Playlist" items={items} onChange={setItems} hasMoveButtons />;
}
