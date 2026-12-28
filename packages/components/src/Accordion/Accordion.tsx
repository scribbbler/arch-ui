import React, { forwardRef, useCallback, useId, useRef, useState } from 'react';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import '../page-styles/pageStyles.css';
import './Accordion.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface AccordionItem {
  /** The header title for this section. Can be a string or ReactNode. */
  title: React.ReactNode;
  /** The content rendered inside the expanded panel. */
  content: React.ReactNode;
  /** When true, this individual item is disabled and cannot be toggled. */
  disabled?: boolean;
}

export type AccordionDensity = 'default' | 'compact';
export type AccordionVariant = 'default' | 'inset';

export interface AccordionProps {
  /** 'compact' has smaller text and less space, for settings and side panels. Defaults to 'default'. */
  density?: AccordionDensity;
  /** 'inset' draws one box with round corners around the sections. Defaults to 'default'. */
  variant?: AccordionVariant;
  /** The heading level of the titles in the page outline. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** Array of accordion sections. */
  items: AccordionItem[];
  /** When true, multiple sections may be open at the same time. Defaults to false. */
  allowMultiple?: boolean;
  /** Indices of sections expanded on first render. */
  defaultExpanded?: number[];
  /**
   * Indices of the open sections, when your app keeps them. Change it in `onChange`, whose texts
   * can go straight in here.
   */
  expanded?: ReadonlyArray<number | string>;
  /** 'start' puts the arrow before the title. Defaults to 'end'. */
  arrowPlacement?: 'start' | 'end';
  /** When true, all accordion panels are disabled and cannot be toggled. Defaults to false. */
  disabled?: boolean;
  /** Called when expanded items change. Receives indices of currently expanded items as strings. */
  onChange?: (expandedItems: string[]) => void;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Accordion
 *
 * A vertically stacked set of interactive headings that reveal or hide
 * associated content panels. Fully keyboard-accessible with arrow-key
 * navigation between headers.
 *
 * @example
 * <Accordion
 *   items={[
 *     { title: 'What is Super UI?', content: 'A design system.' },
 *     { title: 'How do I install it?', content: 'Run pnpm add @superuikit/components.' },
 *   ]}
 * />
 */
const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    items,
    allowMultiple = false,
    defaultExpanded = [],
    expanded,
    arrowPlacement = 'end',
    disabled = false,
    onChange,
    density = 'default',
    variant = 'default',
    headingLevel = 3,
    className,
  },
  ref
) {
  const uid = useId();
  const [ownExpanded, setOwnExpanded] = useState<ReadonlyArray<number | string>>(defaultExpanded);
  const openIndices = new Set((expanded ?? ownExpanded).map(Number));
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggle = (index: number) => {
    const next = new Set(allowMultiple || openIndices.has(index) ? openIndices : []);
    if (!next.delete(index)) next.add(index);
    if (expanded === undefined) setOwnExpanded([...next]);
    onChange?.([...next].map(String));
  };

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
      const count = items.length;
      let nextIndex: number | null = null;

      if (event.key === 'ArrowDown') {
        nextIndex = (index + 1) % count;
      } else if (event.key === 'ArrowUp') {
        nextIndex = (index - 1 + count) % count;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = count - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        triggerRefs.current[nextIndex]?.focus();
      }
    },
    [items.length]
  );

  const Heading = `h${headingLevel}` as const;

  const classes = [
    'superui-accordion',
    density === 'compact' && 'superui-accordion--compact',
    variant === 'inset' && 'superui-accordion--inset',
    arrowPlacement === 'start' && 'superui-accordion--arrow-start',
    disabled ? 'superui-accordion--disabled' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div ref={ref} className={classes}>
      {items.map((item, index) => {
        const isOpen = openIndices.has(index);
        const triggerId = `${uid}-trigger-${index}`;
        const panelId = `${uid}-panel-${index}`;
        const isItemDisabled = disabled || item.disabled === true;

        return (
          <div key={index} className={`superui-accordion__item${isItemDisabled ? ' superui-accordion__item--disabled' : ''}`}>
            <Heading className="superui-accordion__header">
              <button
                id={triggerId}
                ref={(el) => {
                  triggerRefs.current[index] = el;
                }}
                type="button"
                className="superui-accordion__trigger"
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-disabled={isItemDisabled ? 'true' : undefined}
                onClick={() => {
                  if (!isItemDisabled) toggle(index);
                }}
                onKeyDown={(e) => handleKeyDown(e, index)}
              >
                <span>{item.title}</span>
                <span className="superui-accordion__icon">
                  <KeyboardArrowDownIcon className="superui-accordion__arrow" />
                </span>
              </button>
            </Heading>
            <div
              id={panelId}
              /* A closed one is empty, so it is no part of the page to go to. */
              role={isOpen ? 'region' : undefined}
              aria-labelledby={isOpen ? triggerId : undefined}
              className="superui-accordion__panel"
              data-open={isOpen ? 'true' : 'false'}
            >
              <div className="superui-accordion__panel-inner">
                <div className="superui-accordion__content">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

export { Accordion };
export default Accordion;
