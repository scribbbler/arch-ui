import React, { forwardRef, useId, useRef } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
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
import { RequestCloseContext, useAskBeforeClose, type UnsavedChangesProps } from '../OverlayCloseButton';
import { Button } from '../Button';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type ModalLabels } from './Modal.labels';
import '../page-styles/pageStyles.css';
import './Modal.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ModalSize = 'small' | 'medium' | 'large' | 'xlarge' | 'full';

export type ModalRole = 'dialog' | 'alertdialog';

export interface ModalProps extends UnsavedChangesProps {
  /** Controls modal visibility. */
  isOpen: boolean;
  /** Called when the modal should close. */
  onClose: () => void;
  /** Controls the max-width of the modal panel. Defaults to 'medium'. */
  size?: ModalSize;
  /** When true, clicking the backdrop closes the modal. Defaults to true. */
  closeOnOverlayClick?: boolean;
  /** When true, pressing Escape closes the modal. Defaults to true. */
  closeOnEscape?: boolean;
  /** ARIA role for the dialog element. Use 'alertdialog' for confirmation dialogs. Defaults to 'dialog'. */
  role?: ModalRole;
  /** When true, the modal animates in and out. Defaults to true. */
  animate?: boolean;
  /**
   * Where it goes. A corner suits one that doesn't block the page. On a phone it is as wide as
   * the screen, at the top or the bottom. Defaults to 'center'.
   */
  placement?: OverlayPlacement;
  /**
   * When false, people can use the page while it is open: no backdrop, and Tab can leave.
   * Defaults to true.
   */
  isBlocking?: boolean;
  /**
   * What gets focus first: the first control, the panel itself, or an element of your own.
   * 'none' leaves focus on the page, with isBlocking={false} only. Defaults to 'first'.
   */
  initialFocus?: InitialFocus;
  /** Modal content — typically ModalHeader, ModalBody, ModalFooter. */
  children?: React.ReactNode;
}

export interface ModalHeaderProps {
  /** Title content. */
  children: React.ReactNode;
  /** Handler for the close button. */
  onClose?: () => void;
  /** Override default labels for internationalisation. */
  labels?: Partial<ModalLabels>;
}

export interface ModalBodyProps {
  /** Body content. */
  children?: React.ReactNode;
  /** Additional class names. */
  className?: string;
}

export interface ModalFooterProps {
  /** Footer content — usually action buttons. */
  children?: React.ReactNode;
  /** Additional class names. */
  className?: string;
}

/* ─── Context ────────────────────────────────────────────────────────────────── */

interface ModalContextValue {
  titleId: string;
}

const ModalContext = React.createContext<ModalContextValue | null>(null);

/* ─── Sub-components ─────────────────────────────────────────────────────────── */

/**
 * ModalHeader — renders the modal title and an optional close button.
 */
const ModalHeader = forwardRef<HTMLElement, ModalHeaderProps>(function ModalHeader(
  { children, onClose, labels },
  ref
) {
  const ctx = React.useContext(ModalContext);
  const requestClose = React.useContext(RequestCloseContext);
  const mergedLabels = useWords('modal', DEFAULT_LABELS, labels);

  return (
    <header ref={ref} className="superui-modal__header">
      <h2 id={ctx ? ctx.titleId : undefined} className="superui-modal__title">
        {children}
      </h2>
      {onClose && (
        <Button
          kind="tertiary"
          size="small"
          shape="square"
          className="superui-modal__close"
          aria-label={mergedLabels.close}
          onClick={() => (requestClose ? requestClose(onClose) : onClose())}
          startEnhancer={<CloseIcon className="superui-modal__close-icon" />}
        />
      )}
    </header>
  );
});

/**
 * ModalBody — scrollable body area.
 */
const ModalBody = forwardRef<HTMLDivElement, ModalBodyProps>(function ModalBody(
  { children, className },
  ref
) {
  const classes = ['superui-modal__body', className].filter(Boolean).join(' ');
  return (
    <ScrollArea ref={ref} className={classes}>
      {children}
    </ScrollArea>
  );
});

/**
 * ModalFooter — footer area, typically containing action buttons.
 */
const ModalFooter = forwardRef<HTMLElement, ModalFooterProps>(function ModalFooter(
  { children, className },
  ref
) {
  const classes = ['superui-modal__footer', className].filter(Boolean).join(' ');
  return (
    <footer ref={ref} className={classes}>
      {children}
    </footer>
  );
});

/* ─── Modal ──────────────────────────────────────────────────────────────────── */

/**
 * Modal
 *
 * A full-overlay dialog with scroll lock, focus management, and configurable
 * size. Composed from Portal, Overlay, and FocusTrap.
 *
 * @example
 * <Modal isOpen={isOpen} onClose={onClose} size="medium">
 *   <ModalHeader onClose={onClose}>Edit profile</ModalHeader>
 *   <ModalBody>…content…</ModalBody>
 *   <ModalFooter>
 *     <Button onClick={onClose}>Cancel</Button>
 *     <Button kind="primary" onClick={handleSave}>Save</Button>
 *   </ModalFooter>
 * </Modal>
 */
function Modal({
  isOpen,
  onClose,
  size = 'medium',
  closeOnOverlayClick = true,
  closeOnEscape = true,
  role = 'dialog',
  animate = true,
  placement = 'center',
  isBlocking = true,
  initialFocus = 'first',
  hasUnsavedChanges = false,
  unsavedChangesLabels,
  children,
}: ModalProps) {
  const titleId = useId();

  useScrollLock(isOpen && isBlocking);

  const { requestClose, question } = useAskBeforeClose({
    isOpen,
    onClose,
    hasUnsavedChanges,
    labels: unsavedChangesLabels,
  });

  const trapRef = useRef<HTMLDivElement>(null);
  useOverlayEscape(trapRef, isOpen, closeOnEscape ? requestClose : undefined);
  const closeOutside = closeOnOverlayClick && isBlocking ? requestClose : undefined;
  const backdropHandlers = useBackdropClick(trapRef, closeOutside);

  if (!isOpen) return null;

  const panelClasses = [
    'superui-modal',
    'superui-modal--visible',
    `superui-modal--${size}`,
    animate ? 'superui-modal--animate' : '',
  ].filter(Boolean).join(' ');

  const trapClasses = [
    'superui-modal__trap',
    placement !== 'center' && `superui-modal__trap--${placement}`,
  ].filter(Boolean).join(' ');

  return (
    <Portal>
      {isBlocking && <Overlay className="superui-overlay--under-panel" onClick={closeOutside && (() => requestClose())} />}
      <div
        className={`superui-modal-wrapper${isBlocking ? '' : ' superui-modal-wrapper--beside'}`}
        {...backdropHandlers}
      >
        <FocusTrap
          ref={trapRef}
          active={isOpen}
          restoreFocus
          initialFocus={initialFocus}
          trapsTab={isBlocking}
          className={trapClasses}
        >
          <ModalContext.Provider value={{ titleId }}>
            <RequestCloseContext.Provider value={requestClose}>
              <ScrollArea
                role={role}
                aria-modal={isBlocking || undefined}
                aria-labelledby={titleId}
                className={panelClasses}
              >
                {children}
              </ScrollArea>
            </RequestCloseContext.Provider>
          </ModalContext.Provider>
        </FocusTrap>
      </div>
      {question}
    </Portal>
  );
}

export { Modal, ModalHeader, ModalBody, ModalFooter, ModalContext };
export type { ModalLabels } from './Modal.labels';
export { DEFAULT_LABELS as DEFAULT_MODAL_LABELS } from './Modal.labels';
export default Modal;
