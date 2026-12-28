import React, { forwardRef, useCallback, useEffect, useId, useRef, useState } from 'react';
import { isRtl } from '../motion/isRtl';
import { keepInView } from '../motion/keepInView';
import { readTime } from '../motion/readTime';
import './Tabs.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface TabItem {
  /** Visible label shown in the tab button. */
  label: string;
  /** Unique identifier for this tab. Used as the controlled value. */
  value: string;
  /** Content rendered inside the tab panel when this tab is active. */
  content: React.ReactNode;
  /** When true the tab is non-interactive and skipped during keyboard navigation. */
  disabled?: boolean;
  /** Optional icon or artwork rendered before the tab label. */
  artwork?: React.ReactNode;
  /** Another icon while the tab is open, such as the filled one. Without it, `artwork` stays. */
  activeArtwork?: React.ReactNode;
  /** A short second line under the label. */
  description?: React.ReactNode;
  /** A Badge or a Tag after the label, such as the number of new messages. */
  badge?: React.ReactNode;
}

export type TabsVariant = 'line' | 'enclosed';
export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsFill = 'fixed' | 'intrinsic';

export interface TabsProps {
  /** Array of tab definitions. */
  tabs: TabItem[];
  /**
   * The start of the ids of the tabs and panels, if you need to link to one: `id-tab-value` and
   * `id-panel-value`. Without it, each Tabs makes its own, so two on one page never share an id.
   */
  id?: string;
  /** The open tab, if your app keeps it. */
  activeValue?: string;
  /** The tab that is open at the start, if the tabs keep it themselves. Defaults to the first one. */
  defaultActiveValue?: string;
  /** Called when the user activates a tab. */
  onChange?: (value: string) => void;
  /** Visual style of the tab bar. Defaults to 'line'. */
  variant?: TabsVariant;
  /** Layout direction. Defaults to 'horizontal'. */
  orientation?: TabsOrientation;
  /**
   * Tab width behaviour. 'intrinsic' sizes tabs to their content.
   * 'fixed' makes all tabs equal width. Defaults to 'intrinsic'.
   */
  fill?: TabsFill;
  /**
   * When true, all tab panels are rendered in the DOM (hidden ones via CSS)
   * so their content is available for SEO. Defaults to false.
   */
  renderAll?: boolean;
  /**
   * What the arrow keys do. 'automatic' opens a tab as soon as it has focus. 'manual' only
   * moves the focus, and Enter or Space opens the tab. Use 'manual' when a panel is slow to
   * load. Defaults to 'automatic'.
   */
  activation?: 'automatic' | 'manual';
  /** When true, the active line slides to the next tab. Defaults to false. */
  isAnimated?: boolean;
  /**
   * Something at the end of the row, such as a button. It is not one of the tabs, and stays
   * in place when they scroll. Only for horizontal tabs.
   */
  endContent?: React.ReactNode;
  /** Names the row of tabs, for screen readers. */
  'aria-label'?: string;
  /** The id of the heading that names the row of tabs. */
  'aria-labelledby'?: string;
  /** Additional class names applied to the root element. */
  className?: string;
}

/* ─── Sliding line ───────────────────────────────────────────────────────────── */

/**
 * Lets the active line start where it was, and end where the stylesheet puts it. So the line
 * is always right when it rests, also after the window or the text changes.
 */
function slideLine(from: DOMRect, tab: HTMLElement, isVertical: boolean): void {
  const duration = readTime(tab, '--motion-semantic-duration-normal');
  const isStill = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
  const to = tab.getBoundingClientRect();
  if (isStill || duration === 0 || !tab.animate || !to.width || !to.height) return;
  tab.animate(
    {
      transform: [
        isVertical
          ? `translateY(${from.top - to.top}px) scaleY(${from.height / to.height})`
          : `translateX(${from.left - to.left}px) scaleX(${from.width / to.width})`,
        'none',
      ],
      transformOrigin: ['0 0', '0 0'],
    },
    {
      duration,
      easing: getComputedStyle(tab).getPropertyValue('--motion-semantic-easing-default').trim() || undefined,
      pseudoElement: '::after',
    }
  );
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Tabs
 *
 * An accessible tab component. Your app can keep the open tab, or the tabs do. Supports horizontal and vertical
 * layouts plus two visual variants. Keyboard navigation follows the ARIA
 * Authoring Practices Guide: arrow keys move between tabs, Home/End jump to
 * the first/last enabled tab, and Tab moves focus into the active panel.
 *
 * @example
 * <Tabs
 *   tabs={[
 *     { label: 'Overview', value: 'overview', content: <p>Overview content</p> },
 *     { label: 'Settings', value: 'settings', content: <p>Settings content</p> },
 *   ]}
 *   activeValue="overview"
 *   onChange={setActiveTab}
 * />
 */
const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    tabs,
    id,
    activeValue: activeValueProp,
    defaultActiveValue,
    onChange,
    variant = 'line',
    orientation = 'horizontal',
    fill = 'intrinsic',
    renderAll = false,
    activation = 'automatic',
    isAnimated = false,
    endContent,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    className,
  },
  ref
) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const ownId = useId();
  const baseId = id ?? ownId;

  const [ownValue, setOwnValue] = useState(
    () => defaultActiveValue ?? tabs.find((tab) => !tab.disabled)?.value
  );
  const activeValue = activeValueProp ?? ownValue;
  const open = useCallback(
    (value: string) => {
      setOwnValue(value);
      onChange?.(value);
    },
    [onChange]
  );

  const activeIndex = tabs.findIndex((tab) => tab.value === activeValue);
  const isVertical = orientation === 'vertical';

  /* A crowded row scrolls to the active tab, and the line slides there. */
  const lastActiveRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const active = tabRefs.current[activeIndex] ?? null;
    const last = lastActiveRef.current;
    lastActiveRef.current = active;
    if (!isVertical) keepInView(active);
    if (isAnimated && active && last?.isConnected && last !== active) {
      slideLine(last.getBoundingClientRect(), active, isVertical);
    }
  }, [activeIndex, isAnimated, isVertical]);

  /* With manual activation, the tab with focus isn't always the active one. */
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const enabledIndices = tabs
    .map((tab, i) => (tab.disabled ? null : i))
    .filter((i): i is number => i !== null);

  const focusTabAt = useCallback(
    (index: number) => {
      const btn = tabRefs.current[index];
      if (btn) {
        btn.focus();
      }
    },
    []
  );

  /* When nothing matches activeValue, the first tab stays reachable with Tab. */
  const tabStop = focusedIndex ?? (activeIndex === -1 ? enabledIndices[0] : activeIndex);

  const moveTo = useCallback(
    (index: number) => {
      focusTabAt(index);
      if (activation === 'automatic') open(tabs[index].value);
    },
    [activation, focusTabAt, open, tabs]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      const isHorizontal = orientation === 'horizontal';
      const isSwapped = isHorizontal && isRtl(event.currentTarget);
      const prevKey = isHorizontal ? (isSwapped ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
      const nextKey = isHorizontal ? (isSwapped ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';

      if (event.key === prevKey || event.key === nextKey) {
        event.preventDefault();
        const currentEnabled = enabledIndices.indexOf(currentIndex);
        if (currentEnabled === -1) return;

        let nextEnabled: number;
        if (event.key === prevKey) {
          nextEnabled =
            currentEnabled === 0
              ? enabledIndices[enabledIndices.length - 1]
              : enabledIndices[currentEnabled - 1];
        } else {
          nextEnabled =
            currentEnabled === enabledIndices.length - 1
              ? enabledIndices[0]
              : enabledIndices[currentEnabled + 1];
        }
        moveTo(nextEnabled);
        return;
      }

      if (event.key === 'Home') {
        event.preventDefault();
        if (enabledIndices.length > 0) {
          moveTo(enabledIndices[0]);
        }
        return;
      }

      if (event.key === 'End') {
        event.preventDefault();
        if (enabledIndices.length > 0) {
          moveTo(enabledIndices[enabledIndices.length - 1]);
        }
      }
    },
    [enabledIndices, moveTo, orientation]
  );

  const hasEnd = !isVertical && endContent !== undefined && endContent !== null;

  const rootClasses = [
    'superui-tabs',
    `superui-tabs--${variant}`,
    `superui-tabs--${orientation}`,
    fill === 'fixed' ? 'superui-tabs--fill-fixed' : '',
    hasEnd ? 'superui-tabs--with-end' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={ref} id={id} className={rootClasses}>
      <div
        role="tablist"
        aria-orientation={orientation}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        className="superui-tabs__tablist"
      >
        {tabs.map((tab, index) => {
          const tabId = `${baseId}-tab-${tab.value}`;
          const panelId = `${baseId}-panel-${tab.value}`;
          const isSelected = tab.value === activeValue;
          const artwork = (isSelected && tab.activeArtwork) || tab.artwork;

          return (
            <button
              key={tab.value}
              id={tabId}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              aria-disabled={tab.disabled ? 'true' : undefined}
              tabIndex={index === tabStop ? 0 : -1}
              className={`superui-tabs__tab${tab.description ? ' superui-tabs__tab--with-description' : ''}`}
              onFocus={() => setFocusedIndex(index)}
              onBlur={() => setFocusedIndex(null)}
              onClick={() => {
                if (!tab.disabled) {
                  open(tab.value);
                }
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
              type="button"
            >
              {artwork && (
                <span className="superui-tabs__artwork" aria-hidden="true">
                  {artwork}
                </span>
              )}
              {tab.description ? (
                <span className="superui-tabs__text">
                  <span>{tab.label}</span>{' '}
                  <span className="superui-tabs__description">{tab.description}</span>
                </span>
              ) : (
                tab.label
              )}
              {tab.badge && <span className="superui-tabs__badge">{tab.badge}</span>}
            </button>
          );
        })}
      </div>
      {hasEnd && <div className="superui-tabs__end">{endContent}</div>}

      {tabs.map((tab) => {
        const tabId = `${baseId}-tab-${tab.value}`;
        const panelId = `${baseId}-panel-${tab.value}`;
        const isActive = tab.value === activeValue;

        if (!renderAll && !isActive) return null;

        return (
          <div
            key={tab.value}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            tabIndex={0}
            className={`superui-tabs__panel${!isActive ? ' superui-tabs__panel--hidden' : ''}`}
            hidden={!isActive && !renderAll ? true : undefined}
          >
            {tab.content}
          </div>
        );
      })}
    </div>
  );
});

export { Tabs };
export default Tabs;
