import React, { createContext, useCallback, useMemo, useState } from 'react';
import { Dialog } from '../Dialog';
import { DEFAULT_UNSAVED_CHANGES_LABELS, type UnsavedChangesLabels } from './OverlayCloseButton.labels';

/* Asks before people lose what they changed in a Modal, Drawer or Sheet.
   See decisions/0039-let-panels-stay-open-beside-the-page.md. */

/** Closes the panel, or runs `close`, after asking if there are unsaved changes. */
export type RequestClose = (close?: () => void) => void;

/** For the buttons inside a panel. Null outside one. */
export const RequestCloseContext = createContext<RequestClose | null>(null);

interface AskOptions {
  isOpen: boolean;
  onClose: () => void;
  hasUnsavedChanges: boolean;
  labels?: Partial<UnsavedChangesLabels>;
}

/** Props that Modal, Drawer and Sheet share. */
export interface UnsavedChangesProps {
  /**
   * When true, Escape, a click outside, the close button in the header and
   * `OverlayCloseButton` first ask if people want to lose their changes. Defaults to false.
   */
  hasUnsavedChanges?: boolean;
  /** Words of that question, to translate or change. */
  unsavedChangesLabels?: Partial<UnsavedChangesLabels>;
}

export function useAskBeforeClose({ isOpen, onClose, hasUnsavedChanges, labels }: AskOptions) {
  /* What to do when people choose to discard. Null while there is no question. */
  const [pending, setPending] = useState<{ close: () => void } | null>(null);
  /* The app can close the panel by itself. Then the question goes too. */
  if (pending && (!isOpen || !hasUnsavedChanges)) setPending(null);

  const requestClose: RequestClose = useCallback(
    (close = onClose) => {
      if (hasUnsavedChanges) setPending({ close });
      else close();
    },
    [hasUnsavedChanges, onClose]
  );

  const words = useMemo(() => ({ ...DEFAULT_UNSAVED_CHANGES_LABELS, ...labels }), [labels]);

  const question = pending && (
    <Dialog
      isOpen
      variant="danger"
      className="superui-dialog--over-panel"
      title={words.title}
      cancelLabel={words.keepEditing}
      confirmLabel={words.discard}
      initialFocus="cancel"
      onClose={() => setPending(null)}
      onConfirm={() => {
        setPending(null);
        pending.close();
      }}
    >
      {words.text}
    </Dialog>
  );

  return { requestClose, question };
}
