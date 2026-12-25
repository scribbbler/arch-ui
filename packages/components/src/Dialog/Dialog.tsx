import React, { forwardRef, useEffect, useId, useRef } from 'react';
import { Portal } from '../Portal';
import { Overlay } from '../Overlay';
import { FocusTrap, ScrollArea, useBackdropClick, useOverlayEscape } from '../FocusTrap';
import { Button } from '../Button';
import { useLocale } from '../Locale';
import './Dialog.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type DialogVariant = 'default' | 'danger';

export interface DialogProps {
  /** Controls dialog visibility. */
  isOpen: boolean;
  /** Called when the dialog should close. */
  onClose: () => void;
  /** Called when the confirm button is clicked. */
  onConfirm: () => void;
  /** Heading text for the dialog. */
  title: string;
  /** Body content of the dialog. */
  children?: React.ReactNode;
  /** Label for the confirm action button. Defaults to 'Confirm'. */
  confirmLabel?: string;
  /** Label for the cancel action button. Defaults to 'Cancel'. */
  cancelLabel?: string;
  /** Visual variant. Use 'danger' for destructive confirmations. Defaults to 'default'. */
  variant?: DialogVariant;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Dialog
 *
 * A lightweight confirmation dialog for simple confirm/cancel actions.
 * Simpler than Modal — use for quick decisions like deletions or confirmations.
 *
 * @example
 * <Dialog isOpen={isOpen} onClose={onClose} onConfirm={handleDelete} title="Delete item?" variant="danger" confirmLabel="Delete">
 *   This action cannot be undone.
 * </Dialog>
 */
const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  {
    isOpen,
    onClose,
    onConfirm,
    title,
    children,
    confirmLabel: confirmLabelProp,
    cancelLabel: cancelLabelProp,
    variant = 'default',
    className,
  },
  ref
) {
  const locale = useLocale();
  const confirmLabel = confirmLabelProp ?? locale.dialog.confirm;
  const cancelLabel = cancelLabelProp ?? locale.dialog.cancel;
  const titleId = useId();
  const bodyId = useId();

  /* Body scroll lock. */
  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const trapRef = useRef<HTMLDivElement>(null);
  useOverlayEscape(trapRef, isOpen, onClose);
  const backdropHandlers = useBackdropClick(trapRef, onClose);

  if (!isOpen) return null;

  const classes = [
    'superui-dialog',
    variant !== 'default' && `superui-dialog--${variant}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Portal>
      <Overlay onClick={onClose} />
      <div className="superui-dialog-wrapper" {...backdropHandlers}>
        <FocusTrap ref={trapRef} active={isOpen} restoreFocus>
          <div
            ref={ref}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={bodyId}
            className={classes}
          >
            <h2 id={titleId} className="superui-dialog__title">
              {title}
            </h2>
            {children && (
              <ScrollArea id={bodyId} className="superui-dialog__body">
                {children}
              </ScrollArea>
            )}
            <footer className="superui-dialog__footer">
              <Button
                kind="tertiary"
                onClick={onClose}
                className="superui-dialog__cancel"
              >
                {cancelLabel}
              </Button>
              <Button
                kind={variant === 'danger' ? 'dangerPrimary' : 'primary'}
                onClick={onConfirm}
                className={
                  variant === 'danger'
                    ? 'superui-dialog__confirm superui-dialog__confirm--danger'
                    : 'superui-dialog__confirm'
                }
              >
                {confirmLabel}
              </Button>
            </footer>
          </div>
        </FocusTrap>
      </div>
    </Portal>
  );
});

export { Dialog };
export default Dialog;
