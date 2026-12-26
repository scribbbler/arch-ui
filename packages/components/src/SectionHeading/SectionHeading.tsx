import React, { forwardRef } from 'react';
import { Heading, type HeadingProps } from '../Heading';
import { Paragraph } from '../Paragraph';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type SectionHeadingLabels } from './SectionHeading.labels';
import './SectionHeading.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type SectionHeadingSize = 'small' | 'medium' | 'large';

export interface SectionHeadingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  /** The name of the section. Long titles wrap. */
  title: React.ReactNode;
  /** Text under the title. */
  description?: React.ReactNode;
  /** One thing at the end of the row, such as a small button. Hidden while loading. */
  endEnhancer?: React.ReactNode;
  /** The heading level in the page outline. Defaults to 2. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** How big the text looks. Independent of level. Defaults to 'medium'. */
  size?: SectionHeadingSize;
  /** Shows placeholders in place of the text. */
  isLoading?: boolean;
  /** id of the heading element, for `aria-labelledby` on the section around it. */
  titleId?: string;
  /** Replaces the built-in words. */
  labels?: Partial<SectionHeadingLabels>;
}

const HEADING_SIZES: Record<SectionHeadingSize, HeadingProps['size']> = {
  small: 'xsmall',
  medium: 'small',
  large: 'medium',
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SectionHeading
 *
 * Names a part of a page, with an optional line of text and one thing at the end.
 *
 * @example
 * <SectionHeading
 *   title="This week's classes"
 *   endEnhancer={<Button kind="secondary" size="compact">See all classes</Button>}
 * />
 */
const SectionHeading = forwardRef<HTMLDivElement, SectionHeadingProps>(function SectionHeading(
  {
    title,
    description,
    endEnhancer,
    level = 2,
    size = 'medium',
    isLoading = false,
    titleId,
    labels,
    className,
    ...rest
  },
  ref
) {
  const { loading } = useWords('sectionHeading', DEFAULT_LABELS, labels);
  const classes = ['superui-section-heading', `superui-section-heading--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <div {...rest} ref={ref} className={classes} aria-busy={isLoading || undefined}>
      <div className="superui-section-heading__text">
        {isLoading ? (
          <>
            <VisuallyHidden>{loading}</VisuallyHidden>
            <Skeleton className="superui-section-heading__title-placeholder" />
            {description && <Skeleton className="superui-section-heading__description-placeholder" />}
          </>
        ) : (
          <>
            {/* Heading passes the id on, but its type doesn't list it. */}
            <Heading {...{ id: titleId }} level={level} size={HEADING_SIZES[size]}>
              {title}
            </Heading>
            {description && (
              <Paragraph as="div" size={size === 'small' ? 'small' : 'medium'} color="color-text-subtle">
                {description}
              </Paragraph>
            )}
          </>
        )}
      </div>
      {endEnhancer && !isLoading && <div className="superui-section-heading__end">{endEnhancer}</div>}
    </div>
  );
});

export { SectionHeading };
export default SectionHeading;
