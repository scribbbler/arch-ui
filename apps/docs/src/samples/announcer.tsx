/* The live examples on the page of Announcer. */
import React, { useState } from 'react';
import { useAnnouncer } from '../../../../packages/components/src/announcer';
import { Button } from '../../../../packages/components/src/Button';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

/** A button that adds a photo. The count is somewhere else on the page. */
export function AddPhotos(): React.ReactElement {
  const announce = useAnnouncer();
  const [count, setCount] = useState(0);
  const add = () => {
    setCount(count + 1);
    announce(count === 0 ? '1 photo added' : `${count + 1} photos added`);
  };
  return (
    <>
      <Button kind="secondary" onClick={add}>
        Add photo
      </Button>
      <span>Photos in this album: {count}</span>
    </>
  );
}

/** A list that people sort. The new place is seen, and said. */
export function SortTasks(): React.ReactElement {
  const announce = useAnnouncer();
  const [tasks, setTasks] = useState(['Call the bank', 'Book a room', 'Write the report']);
  const moveUp = (index: number) => {
    const next = [...tasks];
    next.splice(index - 1, 0, ...next.splice(index, 1));
    setTasks(next);
    announce(`${tasks[index]} moved to place ${index}`);
  };
  return (
    <Stack gap="spacing-component-medium">
      <Paragraph>Today</Paragraph>
      <List as="ol" variant="none">
        {tasks.map((task, index) => (
          <ListItem
            key={task}
            endEnhancer={
              index > 0 && (
                <Button kind="secondary" size="small" aria-label={`Move up: ${task}`} onClick={() => moveUp(index)}>
                  Move up
                </Button>
              )
            }
          >
            {task}
          </ListItem>
        ))}
      </List>
    </Stack>
  );
}
