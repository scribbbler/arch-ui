import React, { forwardRef, useEffect, useRef } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { InboxIcon } from '@superuikit/icons/InboxIcon';
import { SearchOffIcon } from '@superuikit/icons/SearchOffIcon';
import { useAnnouncer } from '../announcer';
import { Heading } from '../Heading';
import { Paragraph } from '../Paragraph';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type EmptyStateLabels } from './EmptyState.labels';
import './EmptyState.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type EmptyStateKind = 'firstUse' | 'allDone' | 'notFound' | 'error';
export type EmptyStateSize = 'small' | 'large';

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** What is missing. */
  title: React.ReactNode;
  /** Why, and what people can do. */
  description?: React.ReactNode;
  /** One button, or two next to each other. */
  action?: React.ReactNode;
  /** Why it is empty. Sets the icon, and whether it is announced. Defaults to 'firstUse'. */
  kind?: EmptyStateKind;
  /** Replaces the icon of the kind. `null` shows none. */
  icon?: React.ReactNode;
  /** The heading level in the page outline. Defaults to 2. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** 'large' for a page or its main area, 'small' inside a card, panel or list. Defaults to 'large'. */
  size?: EmptyStateSize;
  /** Shows placeholders until you know whether there is content. */
  isLoading?: boolean;
  /**
   * Tells people who use a screen reader when it appears, and when its words change.
   * Defaults to true for 'notFound' and 'error'.
   */
  isAnnounced?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<EmptyStateLabels>;
}

const ICONS: Record<EmptyStateKind, React.ReactNode> = {
  firstUse: <InboxIcon />,
  allDone: <CheckCircleIcon filled />,
  notFound: <SearchOffIcon />,
  error: <ErrorIcon filled />,
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * EmptyState
 *
 * Fills the place where content would be. Says what is missing, why, and what to do next.
 *
 * @example
 * <EmptyState
 *   title="No recipes yet"
 *   description="Save a glaze recipe to find it here."
 *   action={<Button>Add a recipe</Button>}
 * />
 */
const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  {
    title,
    description,
    action,
    kind = 'firstUse',
    icon: iconProp,
    level = 2,
    size = 'large',
    isLoading = false,
    isAnnounced = kind === 'notFound' || kind === 'error',
    labels,
    className,
    ...rest
  },
  ref
) {
  const icon = iconProp === undefined ? ICONS[kind] : iconProp;
  const { loading } = useWords('emptyState', DEFAULT_LABELS, labels);
  const announce = useAnnouncer();
  const textRef = useRef<HTMLDivElement>(null);
  const announcedRef = useRef('');

  /* Runs with every render, because the title can be any content. It speaks only new words. */
  useEffect(() => {
    const lines = Array.from(textRef.current?.children ?? [], (line) => line.textContent?.trim());
    /* A full stop makes a screen reader pause between the title and the text. */
    const words = lines.filter(Boolean).join(lines[0]?.match(/[.!?。…]$/) ? ' ' : '. ');
    if (isAnnounced && words && words !== announcedRef.current) announce(words);
    announcedRef.current = isAnnounced ? words : '';
  });

  const classes = [
    'superui-empty-state',
    `superui-empty-state--${size}`,
    kind === 'allDone' && 'superui-empty-state--all-done',
    kind === 'error' && 'superui-empty-state--error',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (isLoading) {
    return (
      <div {...rest} ref={ref} className={classes} aria-busy>
        <VisuallyHidden>{loading}</VisuallyHidden>
        {icon !== null && <Skeleton variant="circular" className="superui-empty-state__icon-placeholder" />}
        <div className="superui-empty-state__text">
          <Skeleton className="superui-empty-state__title-placeholder" />
          <Skeleton className="superui-empty-state__description-placeholder" />
        </div>
      </div>
    );
  }

  return (
    <div {...rest} ref={ref} className={classes}>
      {icon !== null && (
        <div className="superui-empty-state__icon" aria-hidden="true">
          {icon}
        </div>
      )}
      <div ref={textRef} className="superui-empty-state__text">
        <Heading level={level} size={size === 'small' ? 'xsmall' : 'small'}>
          {title}
        </Heading>
        {description && (
          <Paragraph as="div" size={size === 'small' ? 'small' : 'medium'} color="color-text-subtle">
            {description}
          </Paragraph>
        )}
      </div>
      {action && <div className="superui-empty-state__action">{action}</div>}
    </div>
  );
});

export { EmptyState };
export default EmptyState;
