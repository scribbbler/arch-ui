import React, { forwardRef, useId, useRef } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Portal } from '../Portal';
import { Overlay } from '../Overlay';
import { Button } from '../Button';
import {
  FocusTrap,
  ScrollArea,
  useOutsideClickAction,
  useOverlayEscape,
  useScrollLock,
  type InitialFocus,
} from '../FocusTrap';
import { RequestCloseContext, useAskBeforeClose, type UnsavedChangesProps } from '../OverlayCloseButton';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type DrawerLabels } from './Drawer.labels';
import '../page-styles/pageStyles.css';
import './Drawer.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type DrawerPosition = 'start' | 'end' | 'top' | 'bottom';

export interface DrawerProps extends UnsavedChangesProps {
  /** Controls drawer visibility. */
  isOpen: boolean;
  /** Called when the drawer should close. */
  onClose: () => void;
  /**
   * Side from which the drawer slides in.
   * Uses CSS logical properties for RTL support. Defaults to 'end'.
   */
  position?: DrawerPosition;
  /**
   * Inline-size (for start/end) or block-size (for top/bottom) of the drawer.
   * Defaults to '20rem'.
   */
  size?: string;
  /** When true, the drawer uses slide-in/out animations. Defaults to true. */
  animate?: boolean;
  /** Drawer content. */
  children?: React.ReactNode;
  /**
   * Adds a ready-made header: this title and a close button. It names the drawer, and stays in
   * view while the content scrolls.
   */
  title?: React.ReactNode;
  /** Buttons at the bottom, such as the main action. They stay in view while the content scrolls. */
  footer?: React.ReactNode;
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
  /**
   * When true, the content stays in the page while the drawer is closed, but hidden. So a
   * half-filled form is still there next time. Defaults to false.
   */
  keepMounted?: boolean;
  /** Words to translate or change. */
  labels?: Partial<DrawerLabels>;
  /** Accessible label for the drawer dialog. Not needed with a title. */
  'aria-label'?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Drawer
 *
 * A panel that slides in from a configurable side of the screen.
 * Uses Portal, Overlay, and FocusTrap. Manages scroll lock and focus.
 * `title` and `footer` add parts that stay in view while the content scrolls.
 *
 * @example
 * <Drawer isOpen={isOpen} onClose={onClose} position="end" size="24rem">
 *   <div>…drawer content…</div>
 * </Drawer>
 */
const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  {
    isOpen,
    onClose,
    position = 'end',
    size = 'var(--drawer-width)',
    animate = true,
    children,
    title,
    footer,
    isBlocking = true,
    initialFocus = 'first',
    keepMounted = false,
    hasUnsavedChanges = false,
    unsavedChangesLabels,
    labels,
    'aria-label': ariaLabel,
  },
  ref
) {
  useScrollLock(isOpen && isBlocking);

  const words = useWords('drawer', DEFAULT_LABELS, labels);
  const titleId = useId();
  const { requestClose, question } = useAskBeforeClose({
    isOpen,
    onClose,
    hasUnsavedChanges,
    labels: unsavedChangesLabels,
  });

  const trapRef = useRef<HTMLDivElement>(null);
  useOverlayEscape(trapRef, isOpen, requestClose);
  useOutsideClickAction(trapRef, isBlocking ? requestClose : undefined);

  /* Compute the size style depending on position axis. */
  const sizeStyle: React.CSSProperties =
    position === 'start' || position === 'end'
      ? { inlineSize: size }
      : { blockSize: size };

  const hasParts = Boolean(title || footer);
  const panelClasses = [
    'superui-drawer',
    `superui-drawer--${position}`,
    isOpen ? 'superui-drawer--open superui-drawer--visible' : 'superui-drawer--closed',
    !animate ? 'superui-drawer--no-animate' : '',
    hasParts ? 'superui-drawer--with-parts' : '',
  ].filter(Boolean).join(' ');

  if (!isOpen && !keepMounted) return null;

  const panel = (
    <FocusTrap
      ref={trapRef}
      active={isOpen}
      restoreFocus
      initialFocus={initialFocus}
      trapsTab={isBlocking}
    >
      <RequestCloseContext.Provider value={requestClose}>
        <ScrollArea
          ref={ref}
          role="dialog"
          aria-modal={isBlocking || undefined}
          aria-label={title ? undefined : ariaLabel}
          aria-labelledby={title ? titleId : undefined}
          className={panelClasses}
          style={sizeStyle}
        >
          {title && (
            <header className="superui-drawer__header">
              <h2 id={titleId} className="superui-drawer__title">
                {title}
              </h2>
              <Button
                kind="tertiary"
                size="compact"
                shape="square"
                className="superui-drawer__close"
                aria-label={words.close}
                onClick={() => requestClose()}
                startEnhancer={<CloseIcon />}
              />
            </header>
          )}
          {hasParts ? <ScrollArea className="superui-drawer__body">{children}</ScrollArea> : children}
          {footer && <footer className="superui-drawer__footer">{footer}</footer>}
        </ScrollArea>
      </RequestCloseContext.Provider>
    </FocusTrap>
  );

  return (
    <Portal>
      {isOpen && isBlocking && <Overlay className="superui-overlay--under-panel" onClick={() => requestClose()} />}
      {keepMounted ? <div hidden={!isOpen}>{panel}</div> : panel}
      {question}
    </Portal>
  );
});

export { Drawer };
export default Drawer;
