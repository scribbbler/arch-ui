import React, { forwardRef } from 'react';
import type { SkeletonGroupLabels } from './SkeletonGroup.labels';
import { LoadingGroupProvider, useLoadingGroup } from './useLoadingGroup';
import './Skeleton.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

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
  const { word } = useLoadingGroup({ isLoading, isAnnounced, labels });

  return (
    <LoadingGroupProvider value={true}>
      <div
        {...rest}
        ref={ref}
        aria-busy={isLoading ? true : undefined}
        className={['superui-skeleton-group', className].filter(Boolean).join(' ')}
      >
        {isLoading ? (
          <>
            {word}
            {placeholder}
          </>
        ) : (
          children
        )}
      </div>
    </LoadingGroupProvider>
  );
});

export { SkeletonGroup };
