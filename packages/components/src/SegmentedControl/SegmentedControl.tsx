import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { useFormReset } from '../field/useFormReset';
import { useKeptValue } from '../kept-value/useKeptValue';
import { isRtl } from '../motion/isRtl';
import { keepInView } from '../motion/keepInView';
import './SegmentedControl.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface SegmentedControlOption {
  /** Visible label for this segment. */
  label: string;
  /** Unique identifier for this segment. */
  id: string;
  /** An icon before the label. */
  artwork?: React.ReactNode;
  /** Replaces `artwork` while the segment is chosen, such as the filled icon. */
  activeArtwork?: React.ReactNode;
  /** When true, only the artwork shows. The label still names the segment. */
  isLabelHidden?: boolean;
  /** A short second line under the label. */
  description?: React.ReactNode;
  /** A Badge after the label, such as a number or a dot. */
  badge?: React.ReactNode;
  /** When true, people can't choose this segment, and the arrow keys skip it. */
  disabled?: boolean;
}

export type SegmentedControlSize = 'mini' | 'compact' | 'default' | 'large';

export interface SegmentedControlProps {
  /** Array of segment options. */
  options: SegmentedControlOption[];
  /** The id of the currently active segment. Leave it out to let the control keep track. */
  activeId?: string;
  /** The segment that is active at the start, for a control that keeps track itself. */
  defaultActiveId?: string;
  /** Called when the user selects a segment. */
  onChange?: (id: string) => void;
  /** Size of the control. Defaults to 'default'. */
  size?: SegmentedControlSize;
  /** Disables the entire control. */
  disabled?: boolean;
  /** Stretches the control to full container width. Defaults to false. */
  fullWidth?: boolean;
  /** Names the control, for screen readers. */
  'aria-label'?: string;
  /** The id of the text that names the control. */
  'aria-labelledby'?: string;
  /** Additional class names applied to the root element. */
  className?: string;
}

/* ─── Size class mapping ─────────────────────────────────────────────────────── */

const sizeClassMap: Record<SegmentedControlSize, string> = {
  mini: 'superui-segmented-control--mini',
  compact: 'superui-segmented-control--compact',
  default: 'superui-segmented-control--default',
  large: 'superui-segmented-control--large',
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SegmentedControl
 *
 * A horizontal set of options where one is always selected. Functions like a
 * compact tab bar. Keyboard navigation follows the ARIA radiogroup pattern:
 * arrow keys move between options, Home/End jump to first/last.
 *
 * @example
 * <SegmentedControl
 *   options={[
 *     { label: 'Day', id: 'day' },
 *     { label: 'Week', id: 'week' },
 *     { label: 'Month', id: 'month' },
 *   ]}
 *   activeId="week"
 *   onChange={setActiveId}
 * />
 */
const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    {
      options,
      activeId: activeIdProp,
      defaultActiveId = '',
      onChange: onChangeProp,
      size = 'default',
      disabled = false,
      fullWidth = false,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      className,
    },
    ref
  ) {
    const [activeId, onChange, resetActiveId] = useKeptValue(activeIdProp, defaultActiveId, onChangeProp, '');
    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);
    useFormReset(rootRef, resetActiveId);
    const segmentRefs = useRef<Array<HTMLButtonElement | null>>([]);

    const focusAt = (index: number) => segmentRefs.current[index]?.focus();

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      const enabledIndices = options
        .map((_, i) => i)
        .filter((i) => !disabled && !options[i].disabled);
      const isSwapped = isRtl(event.currentTarget);
      const prevKey = isSwapped ? 'ArrowRight' : 'ArrowLeft';
      const nextKey = isSwapped ? 'ArrowLeft' : 'ArrowRight';

      const currentPos = enabledIndices.indexOf(currentIndex);
      if (currentPos === -1) return;

      let nextIndex: number | undefined;

      if (event.key === prevKey || event.key === 'ArrowUp') {
        event.preventDefault();
        nextIndex =
          currentPos === 0
            ? enabledIndices[enabledIndices.length - 1]
            : enabledIndices[currentPos - 1];
      } else if (event.key === nextKey || event.key === 'ArrowDown') {
        event.preventDefault();
        nextIndex =
          currentPos === enabledIndices.length - 1
            ? enabledIndices[0]
            : enabledIndices[currentPos + 1];
      } else if (event.key === 'Home') {
        event.preventDefault();
        nextIndex = enabledIndices[0];
      } else if (event.key === 'End') {
        event.preventDefault();
        nextIndex = enabledIndices[enabledIndices.length - 1];
      }

      if (nextIndex !== undefined) {
        focusAt(nextIndex);
        onChange(options[nextIndex].id);
      }
    };

    /* When nothing matches activeId, the first segment stays reachable with Tab. */
    const activeIndex = options.findIndex((option) => option.id === activeId);
    const tabStop =
      activeIndex === -1 || options[activeIndex].disabled
        ? Math.max(0, options.findIndex((option) => !option.disabled))
        : activeIndex;

    /* A crowded control scrolls to the active segment. */
    useEffect(() => {
      keepInView(segmentRefs.current[activeIndex]);
    }, [activeIndex]);

    const rootClasses = [
      'superui-segmented-control',
      sizeClassMap[size],
      fullWidth && 'superui-segmented-control--full-width',
      disabled && 'superui-segmented-control--disabled',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div ref={rootRef} role="radiogroup" aria-label={ariaLabel} aria-labelledby={ariaLabelledby} className={rootClasses}>
        {options.map((option, index) => {
          const isActive = option.id === activeId;
          const isDisabled = disabled || option.disabled;
          const hasMore = option.artwork || option.badge || option.description;

          return (
            <button
              key={option.id}
              ref={(el) => {
                segmentRefs.current[index] = el;
              }}
              role="radio"
              type="button"
              aria-checked={isActive}
              tabIndex={index === tabStop ? 0 : -1}
              aria-label={option.isLabelHidden ? option.label : undefined}
              title={option.isLabelHidden ? option.label : undefined}
              disabled={isDisabled}
              className={[
                'superui-segmented-control__segment',
                isActive && 'superui-segmented-control__segment--active',
                option.description && 'superui-segmented-control__segment--with-description',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => {
                if (!isDisabled) {
                  onChange(option.id);
                }
              }}
              onKeyDown={(e) => handleKeyDown(e, index)}
            >
              {hasMore ? (
                <>
                  <span className="superui-segmented-control__label-block">
                    {option.artwork && (
                      <span className="superui-segmented-control__artwork" aria-hidden="true">
                        {isActive ? (option.activeArtwork ?? option.artwork) : option.artwork}
                      </span>
                    )}
                    {!option.isLabelHidden && option.label}
                    {option.badge}
                  </span>{' '}
                  {option.description && (
                    <span className="superui-segmented-control__description">{option.description}</span>
                  )}
                </>
              ) : (
                <span>{option.label}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }
);

export { SegmentedControl };
export default SegmentedControl;
