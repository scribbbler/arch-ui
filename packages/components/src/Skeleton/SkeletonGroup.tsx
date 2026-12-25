import React, { createContext, forwardRef, useContext, useEffect, useRef } from 'react';
import { useAnnouncer } from '../announcer';
import { VisuallyHidden } from '../VisuallyHidden';
import './Skeleton.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface SkeletonGroupLabels {
  /** Said when loading starts. */
  loading: string;
  /** Said when the content is there. */
  loaded: string;
}

export interface SkeletonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shows the placeholder. When it turns false, the children show. Defaults to true. */
  isLoading?: boolean;
  /** The shapes to show while loading, usually a few Skeletons. */
  placeholder?: React.ReactNode;
  /** The real content. */
  children?: React.ReactNode;
  /** Tells people who use a screen reader when loading starts and ends. Defaults to true. */
  isAnnounced?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<SkeletonGroupLabels>;
}

const DEFAULT_LABELS: SkeletonGroupLabels = { loading: 'Loading', loaded: 'Loaded' };

/* The outer group speaks for the groups inside it. */
const IsInGroupContext = createContext(false);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SkeletonGroup
 *
 * Shows a placeholder until the content is there, and says "Loading" once, however
 * many shapes there are.
 *
 * @example
 * <SkeletonGroup isLoading={!classes} placeholder={<Skeleton rows={3} />}>
 *   <ClassList classes={classes} />
 * </SkeletonGroup>
 */
const SkeletonGroup = forwardRef<HTMLDivElement, SkeletonGroupProps>(function SkeletonGroup(
  { isLoading = true, placeholder, children, isAnnounced = true, labels, className, ...rest },
  ref
) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const isInGroup = useContext(IsInGroupContext);
  const isHeard = isAnnounced && !isInGroup;

  const announce = useAnnouncer();
  const wasLoading = useRef(false);
  useEffect(() => {
    if (wasLoading.current === isLoading) return;
    wasLoading.current = isLoading;
    if (isHeard) announce(isLoading ? text.loading : text.loaded);
  });

  return (
    <IsInGroupContext.Provider value={true}>
      <div
        {...rest}
        ref={ref}
        aria-busy={isLoading ? true : undefined}
        className={['superui-skeleton-group', className].filter(Boolean).join(' ')}
      >
        {isLoading ? (
          <>
            {isHeard && <VisuallyHidden>{text.loading}</VisuallyHidden>}
            {placeholder}
          </>
        ) : (
          children
        )}
      </div>
    </IsInGroupContext.Provider>
  );
});

export { SkeletonGroup };
