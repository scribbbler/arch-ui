/* The live examples on the page of Confirm and undo. */
import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Dialog } from '../../../../packages/components/src/Dialog';
import { List, ListItem } from '../../../../packages/components/src/List';
import { SnackbarProvider, useSnackbar } from '../../../../packages/components/src/Snackbar';

const START = ['Budget.xlsx', 'Meeting notes.pdf', 'Team photo.jpg'];

function Files(): React.ReactElement {
  const [files, setFiles] = useState(START);
  const { snackbar } = useSnackbar();

  const remove = (file: string) => {
    const before = files;
    setFiles(files.filter((other) => other !== file));
    const bar = snackbar({
      message: `${file} removed`,
      actionLabel: 'Undo',
      onAction: () => {
        setFiles(before);
        bar.close();
      },
    });
  };

  if (!files.length) {
    return (
      <Button kind="secondary" onClick={() => setFiles(START)}>
        Bring the files back
      </Button>
    );
  }
  return (
    <List>
      {files.map((file) => (
        <ListItem
          key={file}
          endEnhancer={
            <Button kind="tertiary" size="small" aria-label={`Remove ${file}`} onClick={() => remove(file)}>
              Remove
            </Button>
          }
        >
          {file}
        </ListItem>
      ))}
    </List>
  );
}

/** The one on top: a file goes at once, and Undo brings it back. */
export const RemoveFiles = () => (
  <SnackbarProvider>
    <Files />
  </SnackbarProvider>
);

/** A question, when there is no way back. */
export function DeleteProject(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <>
      <Button kind="dangerSecondary" onClick={() => setIsOpen(true)}>
        Delete project
      </Button>
      <Dialog
        isOpen={isOpen}
        onClose={close}
        onConfirm={close}
        variant="danger"
        title="Delete the project Website?"
        confirmLabel="Delete project"
        cancelLabel="Keep project"
      >
        All 24 tasks and 310 files go away. We can’t bring them back.
      </Dialog>
    </>
  );
}
