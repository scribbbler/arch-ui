import React, { forwardRef, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { useAnnouncer } from '../announcer';
import { Portal } from '../Portal';
import { Overlay } from '../Overlay';
import {
  FocusTrap,
  ScrollArea,
  useOutsideClickAction,
  useOverlayEscape,
  useScrollLock,
  type InitialFocus,
} from '../FocusTrap';
import { Button } from '../Button';
import { RequestCloseContext, useAskBeforeClose, type UnsavedChangesProps } from '../OverlayCloseButton';
import { ProgressBar } from '../ProgressBar';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type SheetLabels } from './Sheet.labels';
import { useSheetDrag } from './useSheetDrag';
import '../page-styles/pageStyles.css';
import './Sheet.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type SheetHeight = 'small' | 'medium' | 'large' | 'xlarge' | 'full';
export type SheetWideLayout = 'bottom' | 'center' | 'side';

export interface SheetProps extends UnsavedChangesProps {
  /** Controls sheet visibility. */
  isOpen: boolean;
  /** Called when the sheet should close. */
  onClose: () => void;
  /** Sheet content. */
  children?: React.ReactNode;
  /** Heading text for the sheet. */
  title?: string;
  /**
   * The heights people can choose. With two or more, the handle is a button that goes to the
   * next one, and people can drag it. Without any, the sheet is as high as its content.
   */
  heights?: SheetHeight[];
  /**
   * Your own sizes for the heights, in vh, dvh, px or rem, such as { small: '12rem' }. Keep them
   * in order, from low to high. The names stay the same, because a screen reader says them.
   */
  heightSizes?: Partial<Record<SheetHeight, string>>;
  /** The height now, kept by your app. */
  height?: SheetHeight;
  /** The height it opens with. The sheet keeps it from there. Defaults to the lowest. */
  defaultHeight?: SheetHeight;
  /** Called when people choose another height. */
  onHeightChange?: (height: SheetHeight) => void;
  /** When true, dragging the handle or the header down closes the sheet. Defaults to false. */
  closeOnSwipe?: boolean;
  /** Adds a back button at the start of the header, such as for the step before. */
  onBack?: () => void;
  /**
   * The step people are at, from 1. When it changes, focus goes to the title, and the content
   * starts at the top.
   */
  step?: number;
  /** How many steps there are. With `step`, it shows a bar with the progress. */
  stepCount?: number;
  /** Buttons in the header, before the close button. */
  headerActions?: React.ReactNode;
  /** Buttons at the bottom, such as the main action. They stay in view while the content scrolls. */
  footer?: React.ReactNode;
  /**
   * The look in a window of 600px or wider: at the bottom, in the center like a dialog, or at
   * the end side. The last two have no handle and take their own height. Defaults to 'bottom'.
   */
  wideLayout?: SheetWideLayout;
  /**
   * When false, people can use the page while it is open: no backdrop, and Tab can leave.
   * Defaults to true.
   */
  isBlocking?: boolean;
  /**
   * What gets focus first: the first control, the sheet itself, or an element of your own.
   * 'none' leaves focus on the page, with isBlocking={false} only. Defaults to 'first', or to
   * 'panel' when the handle is a button.
   */
  initialFocus?: InitialFocus;
  /** Words to translate or change. */
  labels?: Partial<SheetLabels>;
  /** Additional CSS class names. */
  className?: string;
}

const ORDER: SheetHeight[] = ['small', 'medium', 'large', 'xlarge', 'full'];

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Sheet
 *
 * A bottom sheet overlay that slides up from the bottom of the screen.
 * Ideal for mobile-first interactions such as action menus or filters. It can have set
 * heights to drag between, steps, and a look of its own on wide screens. Everything a drag
 * does also works with a button.
 *
 * @example
 * <Sheet isOpen={isOpen} onClose={onClose} title="Filter options">
 *   <p>Sheet content here</p>
 * </Sheet>
 *
 * @example
 * <Sheet isOpen={isOpen} onClose={onClose} title="Classes near you" heights={['small', 'large']} closeOnSwipe>
 *   <ClassList />
 * </Sheet>
 */
const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  {
    isOpen,
    onClose,
    children,
    title,
    heights: heightsProp,
    heightSizes,
    height: heightProp,
    defaultHeight,
    onHeightChange,
    closeOnSwipe = false,
    onBack,
    step,
    stepCount,
    headerActions,
    footer,
    wideLayout = 'bottom',
    isBlocking = true,
    initialFocus: initialFocusProp,
    hasUnsavedChanges = false,
    unsavedChangesLabels,
    labels,
    className,
  },
  ref
) {
  const titleId = useId();
  const words = useWords('sheet', DEFAULT_LABELS, labels);
  const announce = useAnnouncer();

  useScrollLock(isOpen && isBlocking);

  const { requestClose, question } = useAskBeforeClose({
    isOpen,
    onClose,
    hasUnsavedChanges,
    labels: unsavedChangesLabels,
  });

  const trapRef = useRef<HTMLDivElement>(null);
  useOverlayEscape(trapRef, isOpen, requestClose);
  useOutsideClickAction(trapRef, isBlocking ? requestClose : undefined);

  /* ─── Height ───────────────────────────────────────────────────────────────── */

  const heights = useMemo(() => ORDER.filter((item) => heightsProp?.includes(item)), [heightsProp]);
  const [heightState, setHeightState] = useState<SheetHeight | undefined>(defaultHeight);
  /* It opens with its first height again next time. */
  if (!isOpen && heightState !== defaultHeight) setHeightState(defaultHeight);
  const wanted = heightProp ?? heightState;
  const height = wanted && heights.includes(wanted) ? wanted : heights[0];
  const canResize = heights.length > 1;

  const changeHeight = (next: SheetHeight) => {
    if (next === height) return;
    setHeightState(next);
    onHeightChange?.(next);
    announce(words[next]);
  };

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const { isDraggable, wasDraggedRef, dragStyle, dragHandlers } = useSheetDrag({
    isOpen,
    sheetRef,
    heights,
    closeOnSwipe,
    onHeight: changeHeight,
    onClose: () => requestClose(),
  });

  const handlePress = () => {
    if (wasDraggedRef.current) {
      wasDraggedRef.current = false;
      return;
    }
    changeHeight(heights[(heights.indexOf(height) + 1) % heights.length]);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    /* A press with the keyboard is never the end of a drag. */
    wasDraggedRef.current = false;
    const index = heights.indexOf(height);
    const target = {
      ArrowUp: heights[index + 1],
      ArrowDown: heights[index - 1],
      Home: heights[0],
      End: heights[heights.length - 1],
    }[event.key];
    if (['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.preventDefault();
    if (target) changeHeight(target);
  };

  /* ─── Steps ────────────────────────────────────────────────────────────────── */

  const titleRef = useRef<HTMLHeadingElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const shownStepRef = useRef(step);
  useEffect(() => {
    const isNewStep = isOpen && shownStepRef.current !== undefined && shownStepRef.current !== step;
    shownStepRef.current = isOpen ? step : undefined;
    if (!isNewStep) return;
    titleRef.current?.focus();
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [step, isOpen]);

  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      sheetRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  if (!isOpen) return null;

  /* The stylesheet and the drag both read the height from these. */
  const sizeStyle = Object.fromEntries(
    Object.entries(heightSizes ?? {}).map(([name, size]) => [`--sheet-height-${name}`, size])
  ) as React.CSSProperties;

  const classes = [
    'superui-sheet',
    height && `superui-sheet--height-${height}`,
    isDraggable && 'superui-sheet--draggable',
    dragStyle && 'superui-sheet--dragging',
    wideLayout !== 'bottom' && `superui-sheet--wide-${wideLayout}`,
    className,
  ].filter(Boolean).join(' ');

  return (
    <Portal>
      {isBlocking && <Overlay className="superui-overlay--under-panel" onClick={() => requestClose()} />}
      <FocusTrap
        ref={trapRef}
        active={isOpen}
        restoreFocus
        initialFocus={initialFocusProp ?? (canResize ? 'panel' : 'first')}
        trapsTab={isBlocking}
      >
        <RequestCloseContext.Provider value={requestClose}>
          <div
            ref={setRef}
            role="dialog"
            tabIndex={-1}
            aria-modal={isBlocking || undefined}
            aria-labelledby={titleId}
            className={classes}
            style={heightSizes || dragStyle ? { ...sizeStyle, ...dragStyle } : undefined}
          >
            <div className="superui-sheet__top" {...dragHandlers}>
              {canResize ? (
                <button
                  type="button"
                  className="superui-sheet__handle"
                  aria-label={words.resize}
                  onClick={handlePress}
                  onKeyDown={handleKeyDown}
                />
              ) : (
                isDraggable && <div className="superui-sheet__handle" />
              )}
              <header className="superui-sheet__header">
                {onBack && (
                  <Button
                    kind="tertiary"
                    size="small"
                    shape="square"
                    className="superui-sheet__back"
                    aria-label={words.back}
                    onClick={onBack}
                    startEnhancer={<ArrowBackIcon className="superui-sheet__back-icon" />}
                  />
                )}
                <h2 ref={titleRef} id={titleId} tabIndex={-1} className="superui-sheet__title">
                  {title}
                </h2>
                {headerActions && <div className="superui-sheet__actions">{headerActions}</div>}
                <Button
                  kind="tertiary"
                  size="small"
                  shape="square"
                  className="superui-sheet__close"
                  aria-label={words.close}
                  onClick={() => requestClose()}
                  startEnhancer={<CloseIcon className="superui-sheet__close-icon" />}
                />
              </header>
              {step !== undefined && stepCount !== undefined && stepCount > 0 && (
                <ProgressBar
                  className="superui-sheet__progress"
                  label={words.progress}
                  value={Math.round((step / stepCount) * 100)}
                  successValue={Infinity}
                  aria-valuetext={words.step(step, stepCount)}
                />
              )}
            </div>
            <ScrollArea ref={bodyRef} className="superui-sheet__body">
              {children}
            </ScrollArea>
            {footer && <footer className="superui-sheet__footer">{footer}</footer>}
          </div>
        </RequestCloseContext.Provider>
      </FocusTrap>
      {question}
    </Portal>
  );
});

export { Sheet };
export default Sheet;
