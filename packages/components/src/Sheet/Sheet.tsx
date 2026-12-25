import React, { forwardRef, useEffect, useId, useRef } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Portal } from '../Portal';
import { Overlay } from '../Overlay';
import { FocusTrap, ScrollArea, useOutsideClickAction, useOverlayEscape } from '../FocusTrap';
import { Button } from '../Button';
import './Sheet.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface SheetProps {
  /** Controls sheet visibility. */
  isOpen: boolean;
  /** Called when the sheet should close. */
  onClose: () => void;
  /** Sheet content. */
  children?: React.ReactNode;
  /** Heading text for the sheet. */
  title?: string;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Sheet
 *
 * A bottom sheet overlay that slides up from the bottom of the screen.
 * Ideal for mobile-first interactions such as action menus or filters.
 *
 * @example
 * <Sheet isOpen={isOpen} onClose={onClose} title="Filter options">
 *   <p>Sheet content here</p>
 * </Sheet>
 */
const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  { isOpen, onClose, children, title, className },
  ref
) {
  const titleId = useId();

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
  useOutsideClickAction(trapRef, onClose);

  if (!isOpen) return null;

  const classes = ['superui-sheet', className].filter(Boolean).join(' ');

  return (
    <Portal>
      <Overlay onClick={onClose} />
      <FocusTrap ref={trapRef} active={isOpen} restoreFocus>
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={classes}
        >
          <div className="superui-sheet__handle" />
          <header className="superui-sheet__header">
            <h2 id={titleId} className="superui-sheet__title">
              {title}
            </h2>
            <Button
              kind="tertiary"
              size="compact"
              shape="square"
              className="superui-sheet__close"
              aria-label="Close sheet"
              onClick={onClose}
              startEnhancer={<CloseIcon className="superui-sheet__close-icon" />}
            />
          </header>
          <ScrollArea className="superui-sheet__body">{children}</ScrollArea>
        </div>
      </FocusTrap>
    </Portal>
  );
});

export { Sheet };
export default Sheet;
