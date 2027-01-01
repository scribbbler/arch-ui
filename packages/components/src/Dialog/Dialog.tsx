import React, { forwardRef, useEffect, useId, useRef } from 'react';
import { Portal } from '../Portal';
import { Overlay } from '../Overlay';
import {
  FocusTrap,
  ScrollArea,
  useBackdropClick,
  useOverlayEscape,
  useScrollLock,
  type InitialFocus,
  type OverlayPlacement,
} from '../FocusTrap';
import { Button } from '../Button';
import { IllustrationSlot } from '../illustration-slot/IllustrationSlot';
import { useWords } from '../Locale/useWords';
import { DIALOG_WORDS } from './Dialog.labels';
import '../page-styles/pageStyles.css';
import './Dialog.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type DialogVariant = 'default' | 'danger';
export type DialogSize = 'xsmall' | 'small' | 'medium' | 'large';
/** 'top' and 'bottom' are in the middle of that edge. */
export type DialogPlacement = OverlayPlacement | 'top' | 'bottom';
export type DialogIllustrationSize = 'medium' | 'large' | 'xlarge';
export type DialogInitialFocus = InitialFocus | 'cancel' | 'confirm';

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
  /** When false, there is only the confirm button. For news that people just have to see. Defaults to true. */
  showCancel?: boolean;
  /** Label for a third button, between cancel and confirm, such as "Don't save". */
  alternativeLabel?: string;
  /** Called when the third button is clicked. */
  onAlternative?: () => void;
  /** When true, the confirm button shows a spinner and can't be pressed again. Defaults to false. */
  isConfirmLoading?: boolean;
  /** An icon above the title. It is decorative, so say what matters in the title. */
  icon?: React.ReactNode;
  /**
   * A badge illustration above the title, instead of the icon: any SVG or image. It is
   * decorative, unless it has an `alt` or `aria-label`.
   */
  illustration?: React.ReactNode;
  /** 'medium' is 56px, 'large' 64px and 'xlarge' 80px. Defaults to 'large'. */
  illustrationSize?: DialogIllustrationSize;
  /** A picture at the top, from edge to edge. Give it `alt` text, empty if it is decorative. */
  picture?: React.ReactNode;
  /** How wide it is. Defaults to 'medium'. */
  size?: DialogSize;
  /**
   * Where it goes. A corner suits one that doesn't block the page. On a phone it is as wide as
   * the screen, at the top or the bottom. Defaults to 'center'.
   */
  placement?: DialogPlacement;
  /**
   * When false, people can use the page while it is open: no backdrop, and Tab can leave.
   * Defaults to true.
   */
  isBlocking?: boolean;
  /**
   * What gets focus first: 'cancel', 'confirm', the first control, the panel itself, or an
   * element of your own. 'none' leaves focus on the page, with isBlocking={false} only.
   * Defaults to 'first'.
   */
  initialFocus?: DialogInitialFocus;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Dialog
 *
 * A lightweight confirmation dialog for simple confirm/cancel actions.
 * Simpler than Modal — use for quick decisions like deletions or confirmations.
 * It has one, two or three buttons.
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
    showCancel = true,
    alternativeLabel,
    onAlternative,
    isConfirmLoading = false,
    icon,
    illustration,
    illustrationSize = 'large',
    picture,
    size = 'medium',
    placement = 'center',
    isBlocking = true,
    initialFocus = 'first',
    className,
  },
  ref
) {
  const words = useWords('dialog', DIALOG_WORDS);
  const confirmLabel = confirmLabelProp ?? words.confirm;
  const cancelLabel = cancelLabelProp ?? words.cancel;
  const titleId = useId();
  const bodyId = useId();

  useScrollLock(isOpen && isBlocking);

  const trapRef = useRef<HTMLDivElement>(null);
  useOverlayEscape(trapRef, isOpen, onClose);
  const backdropHandlers = useBackdropClick(trapRef, isBlocking ? onClose : undefined);

  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const buttonRefs = { cancel: cancelRef, confirm: confirmRef };
  const firstFocus =
    initialFocus === 'cancel' || initialFocus === 'confirm' ? buttonRefs[initialFocus] : initialFocus;

  /* A button that starts to load can't keep focus, so it would fall out of the dialog. */
  useEffect(() => {
    if (!isConfirmLoading || document.activeElement !== document.body) return;
    trapRef.current?.querySelector<HTMLElement>('.superui-dialog')?.focus();
  }, [isConfirmLoading]);

  if (!isOpen) return null;

  const classes = [
    'superui-dialog',
    variant !== 'default' && `superui-dialog--${variant}`,
    size !== 'medium' && `superui-dialog--${size}`,
    placement !== 'center' &&
      `superui-dialog--${placement === 'top' || placement === 'bottom' ? 'edge' : 'corner'} superui-dialog--${placement}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Portal>
      {isBlocking && <Overlay className="superui-overlay--under-panel" onClick={onClose} />}
      <div
        className={`superui-dialog-wrapper${isBlocking ? '' : ' superui-dialog-wrapper--beside'}`}
        {...backdropHandlers}
      >
        <FocusTrap
          ref={trapRef}
          active={isOpen}
          restoreFocus
          initialFocus={firstFocus}
          trapsTab={isBlocking}
        >
          <div
            ref={ref}
            role={isBlocking ? 'alertdialog' : 'dialog'}
            tabIndex={-1}
            aria-modal={isBlocking || undefined}
            aria-labelledby={titleId}
            aria-describedby={children ? bodyId : undefined}
            className={classes}
          >
            {picture && <div className="superui-dialog__picture">{picture}</div>}
            {illustration && (
              <IllustrationSlot size={illustrationSize} className="superui-dialog__illustration">
                {illustration}
              </IllustrationSlot>
            )}
            {icon && !illustration && (
              <span className="superui-dialog__icon" aria-hidden="true">
                {icon}
              </span>
            )}
            <h2 id={titleId} className="superui-dialog__title">
              {title}
            </h2>
            {children && (
              <ScrollArea id={bodyId} className="superui-dialog__body">
                {children}
              </ScrollArea>
            )}
            <footer className="superui-dialog__footer">
              {showCancel && (
                <Button
                  ref={cancelRef}
                  kind="tertiary"
                  onClick={onClose}
                  className="superui-dialog__cancel"
                >
                  {cancelLabel}
                </Button>
              )}
              {alternativeLabel && (
                <Button
                  kind="secondary"
                  onClick={onAlternative}
                  className="superui-dialog__alternative"
                >
                  {alternativeLabel}
                </Button>
              )}
              <Button
                ref={confirmRef}
                isLoading={isConfirmLoading}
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
