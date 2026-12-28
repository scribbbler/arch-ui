import React, { forwardRef } from 'react';
import { LinkOffIcon } from '@superuikit/icons/LinkOffIcon';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AiSourceLabels } from './AiSource.labels';
import { isSafeAiLink } from './isSafeAiLink';
import '../page-styles/pageStyles.css';
import './AiSource.css';

export interface AiSourceProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'children'> {
  /** The name of the source. */
  title: string;
  /** Where it is. Anything but a normal web address, mail, phone or the same site gets no link. */
  href?: string;
  /** Its number in the list. */
  number?: number;
  /** The source is gone, or this person can't open it. Defaults to false. */
  isUnavailable?: boolean;
  /** Opens it in a new tab, so the conversation stays open. Defaults to false. */
  opensNewTab?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<AiSourceLabels>;
}

/**
 * AiSource
 *
 * Names a source right after the sentence it supports.
 *
 * @example
 * <p>Standard delivery takes about 3 days. <AiSource number={1} title="Delivery guide" href="/guides/delivery" /></p>
 */
const AiSource = forwardRef<HTMLElement, AiSourceProps>(function AiSource(
  { title, href, number, isUnavailable = false, opensNewTab = false, labels, className, ...rest },
  ref
) {
  const words = useWords('aiSource', DEFAULT_LABELS, labels);
  const isLink = !isUnavailable && isSafeAiLink(href);
  const classes = ['superui-ai-source', isUnavailable && 'superui-ai-source--unavailable', className]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <VisuallyHidden>{words.source}</VisuallyHidden>{' '}
      {number !== undefined && <span className="superui-ai-source__number">{number}</span>}{' '}
      <span dir="auto" className="superui-ai-source__title">
        {title}
      </span>
      {isUnavailable && (
        <>
          <LinkOffIcon className="superui-ai-source__icon" />
          <VisuallyHidden>, {words.unavailable}</VisuallyHidden>
        </>
      )}
      {isLink && opensNewTab && <VisuallyHidden>, {words.newTab}</VisuallyHidden>}
    </>
  );

  /* The full title shows on hover, because a long one is cut off. */
  if (!isLink) {
    return (
      <span title={title} {...rest} ref={ref as React.Ref<HTMLSpanElement>} className={classes}>
        {content}
      </span>
    );
  }
  return (
    <a
      title={title}
      {...rest}
      ref={ref as React.Ref<HTMLAnchorElement>}
      href={href}
      {...(opensNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
      className={classes}
    >
      {content}
    </a>
  );
});

export { AiSource };
export default AiSource;
