import React, { forwardRef, useId, useState } from 'react';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { LinkOffIcon } from '@superuikit/icons/LinkOffIcon';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AiSourceLabels } from './AiSource.labels';
import { isSafeAiLink } from './isSafeAiLink';
import '../page-styles/pageStyles.css';
import './AiSource.css';

export interface AiSourceItem {
  /** The name of the source. */
  title: string;
  /** Where it is. Anything but a normal web address, mail, phone or the same site gets no link. */
  href?: string;
  /** Who wrote it, or which page, such as "Help center, page 12". */
  detail?: React.ReactNode;
  /** The sentences that the answer used. Opens in the row. */
  excerpt?: React.ReactNode;
  /** The source is gone, or this person can't open it. */
  isUnavailable?: boolean;
  /** Opens it in a new tab, so the conversation stays open. */
  opensNewTab?: boolean;
}

export interface AiSourceListProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** The sources. Their order gives the numbers. */
  items: AiSourceItem[];
  /** The words above the list. Defaults to 'Sources'. */
  label?: string;
  /** Replaces the built-in words. */
  labels?: Partial<AiSourceLabels>;
  /**
   * Makes this list a landmark with this name, such as "Sources about delivery". Give each list on
   * a page another one. Leave it out in a conversation, where every answer has its own list.
   */
  'aria-label'?: string;
}

interface RowProps {
  item: AiSourceItem;
  number: number;
  words: AiSourceLabels;
}

function Row({ item, number, words }: RowProps) {
  const { title, href, detail, excerpt, isUnavailable = false, opensNewTab } = item;
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const isLink = !isUnavailable && isSafeAiLink(href);

  return (
    <li className="superui-ai-source-list__item">
      <span className="superui-ai-source__number" aria-hidden="true">
        {number}
      </span>
      <div className="superui-ai-source-list__text">
        {isLink ? (
          <a
            id={`${id}-title`}
            dir="auto"
            href={href}
            {...(opensNewTab && { target: '_blank', rel: 'noopener noreferrer' })}
            className="superui-ai-source-list__title superui-ai-source-list__link"
          >
            {title}
            {opensNewTab && <VisuallyHidden>, {words.newTab}</VisuallyHidden>}
          </a>
        ) : (
          <span id={`${id}-title`} dir="auto" className="superui-ai-source-list__title">
            {title}
          </span>
        )}
        {detail && (
          <span dir="auto" className="superui-ai-source-list__detail">
            {detail}
          </span>
        )}
        {isUnavailable && (
          <span className="superui-ai-source-list__detail superui-ai-source-list__unavailable">
            <LinkOffIcon className="superui-ai-source__icon" />
            {words.unavailable}
          </span>
        )}
        {excerpt && (
          <>
            <button
              type="button"
              id={`${id}-button`}
              className="superui-ai-source-list__toggle"
              aria-expanded={isOpen}
              aria-controls={`${id}-excerpt`}
              aria-labelledby={`${id}-button ${id}-title`}
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? words.hidePassage : words.showPassage}
              <KeyboardArrowDownIcon className="superui-ai-source-list__arrow" />
            </button>
            <blockquote id={`${id}-excerpt`} hidden={!isOpen} dir="auto" className="superui-ai-source-list__excerpt">
              {excerpt}
            </blockquote>
          </>
        )}
      </div>
    </li>
  );
}

/**
 * AiSourceList
 *
 * The sources under an answer. A row can open to show the passage that the answer used.
 * The words above it name the list. It is a landmark only with an `aria-label`, because a
 * conversation has many of these, and landmarks with the same name are of no help.
 *
 * @example
 * <AiSourceList items={[{ title: 'Delivery guide', href: '/guides/delivery', detail: 'Help center, page 12' }]} />
 */
const AiSourceList = forwardRef<HTMLElement, AiSourceListProps>(function AiSourceList(
  { items, label, labels, className, ...rest },
  ref
) {
  const words = useWords('aiSource', DEFAULT_LABELS, labels);
  const id = useId();
  if (items.length === 0) return null;

  return (
    <section
      {...rest}
      ref={ref}
      className={['superui-ai-source-list', className].filter(Boolean).join(' ')}
    >
      <div id={id} className="superui-ai-source-list__label">
        {label ?? words.sources}
      </div>
      <ol role="list" aria-labelledby={id} className="superui-ai-source-list__items">
        {items.map((item, index) => (
          <Row key={`${index}-${item.title}`} item={item} number={index + 1} words={words} />
        ))}
      </ol>
    </section>
  );
});

export { AiSourceList };
export default AiSourceList;
