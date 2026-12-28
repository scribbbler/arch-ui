import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useAnnouncer } from '../announcer';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type SkeletonGroupLabels } from './SkeletonGroup.labels';

/* The outer group speaks for the groups inside it. */
const IsInGroupContext = createContext(false);

export const LoadingGroupProvider = IsInGroupContext.Provider;

interface Options {
  isLoading: boolean;
  isAnnounced?: boolean;
  labels?: Partial<SkeletonGroupLabels>;
}

/** Says once when loading starts and ends. Gives the hidden word to put before the shapes, and whether this is inside another group. */
export function useLoadingGroup({ isLoading, isAnnounced = true, labels }: Options) {
  const text = useWords('skeletonGroup', DEFAULT_LABELS, labels);
  const isInGroup = useContext(IsInGroupContext);
  const isHeard = isAnnounced && !isInGroup;

  const announce = useAnnouncer();
  const wasLoading = useRef(false);
  useEffect(() => {
    if (wasLoading.current === isLoading) return;
    wasLoading.current = isLoading;
    if (isHeard) announce(isLoading ? text.loading : text.loaded);
  });

  return { isInGroup, word: isLoading && isHeard ? <VisuallyHidden>{text.loading}</VisuallyHidden> : null };
}
